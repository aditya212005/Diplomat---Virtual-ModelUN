from app.models import Committee, Country, Room, User


def register(client, full_name, email, role="organiser"):
    response = client.post("/api/auth/register", json={
        "full_name": full_name,
        "email": email,
        "password": "SecurePass123!",
        "role": role,
    })
    assert response.status_code == 201
    return response.json()


def login(client, email):
    response = client.post("/api/auth/login", json={
        "email": email,
        "password": "SecurePass123!",
    })
    assert response.status_code == 200
    return response


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_registration_login_and_persistent_session(client):
    register(client, "Test Organiser", "organiser@example.org")
    login(client, "organiser@example.org")
    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "organiser@example.org"


def test_unsc_two_delegate_workflow(client, test_db):
    login_response = register(client, "Room Organiser", "organiser2@example.org")
    login(client, "organiser2@example.org")

    db = test_db()
    committee = Committee(name="UNSC Test Session", committee_type="security-council", description="")
    db.add(committee)
    china = Country(id="cn", country_name="China", iso_alpha_2="CN", iso_alpha_3="CHN", flag="🇨🇳")
    mexico = Country(id="mx", country_name="Mexico", iso_alpha_2="MX", iso_alpha_3="MEX", flag="🇲🇽")
    db.add_all([china, mexico])
    db.flush()
    organiser = db.query(User).filter(User.email == "organiser2@example.org").first()
    room = Room(
        committee_id=committee.id,
        organiser_id=organiser.id,
        room_name="UNSC Test Session",
        agenda="Security test",
        max_participants=2,
        allow_duplicate_country_assignments=False,
    )
    db.add(room)
    db.commit()
    room_id = room.id
    db.close()

    invitation = client.post(f"/api/rooms/{room_id}/invitations")
    assert invitation.status_code == 200
    invitation_code = invitation.json()["invitation_url_code"]

    participant_a = client.post(
        f"/api/rooms/{room_id}/register",
        json={
            "invitation_code": invitation_code,
            "full_name": "Delegate A",
            "email": "delegate-a@example.org",
            "requested_country_id": "cn",
            "institution": "A",
        },
    )
    participant_b = client.post(
        f"/api/rooms/{room_id}/register",
        json={
            "invitation_code": invitation_code,
            "full_name": "Delegate B",
            "email": "delegate-b@example.org",
            "requested_country_id": "mx",
            "institution": "B",
        },
    )
    assert participant_a.status_code == 201
    assert participant_b.status_code == 201
    assert participant_a.json()["id"] != participant_b.json()["id"]

    participant_a_id = participant_a.json()["id"]
    participant_b_id = participant_b.json()["id"]
    assign_a = client.patch(
        f"/api/participants/{participant_a_id}/assign-country",
        json={"country_id": "cn"},
    )
    assign_b = client.patch(
        f"/api/participants/{participant_b_id}/assign-country",
        json={"country_id": "mx"},
    )
    assert assign_a.status_code == 200
    assert assign_b.status_code == 200
    approve_a = client.patch(f"/api/participants/{participant_a_id}/approve")
    approve_b = client.patch(f"/api/participants/{participant_b_id}/approve")
    assert approve_a.status_code == 200
    assert approve_b.status_code == 200

    applications = client.get(f"/api/rooms/{room_id}/participants")
    assert applications.status_code == 200
    assert len(applications.json()) == 2


def test_duplicate_country_assignment_is_rejected(client, test_db):
    register(client, "Duplicate Organiser", "duplicate@example.org")
    login(client, "duplicate@example.org")
    db = test_db()
    committee = Committee(name="Duplicate Test", committee_type="custom", description="")
    db.add(committee)
    db.flush()
    country = Country(id="ph", country_name="Philippines", iso_alpha_2="PH", iso_alpha_3="PHL", flag="🇵🇭")
    db.add(country)
    organiser = db.query(User).filter(User.email == "duplicate@example.org").first()
    room = Room(
        committee_id=committee.id,
        organiser_id=organiser.id,
        room_name="Duplicate Room",
        allow_duplicate_country_assignments=False,
    )
    db.add(room)
    db.flush()
    db.commit()
    invitation = client.post(f"/api/rooms/{room.id}/invitations")
    code = invitation.json()["invitation_url_code"]
    first = client.post(f"/api/rooms/{room.id}/register", json={
        "invitation_code": code,
        "full_name": "First Delegate",
        "email": "first@example.org",
        "requested_country_id": "ph",
        "institution": "",
    })
    second = client.post(f"/api/rooms/{room.id}/register", json={
        "invitation_code": code,
        "full_name": "Second Delegate",
        "email": "second@example.org",
        "requested_country_id": "ph",
        "institution": "",
    })
    db.close()
    first_id = first.json()["id"]
    second_id = second.json()["id"]
    assert client.patch(
        f"/api/participants/{first_id}/assign-country",
        json={"country_id": "ph"},
    ).status_code == 200
    assert client.patch(
        f"/api/participants/{first_id}/approve",
    ).status_code == 200
    assert client.patch(
        f"/api/participants/{second_id}/assign-country",
        json={"country_id": "ph"},
    ).status_code == 409


def test_unauthenticated_user_is_forbidden_from_private_participant(client):
    response = client.get("/api/participants/not-a-real-participant")
    assert response.status_code == 401
