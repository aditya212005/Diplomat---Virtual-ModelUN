import { useState } from "react";
import { Radio, CalendarClock, ScrollText, Plus, X } from "lucide-react";
import type { CommitteeInfo, CommitteeConfiguration, CommitteeType } from "@/types/committee";
import { countryDirectory, searchCountries } from "@/data/countryDirectory";
import { countryDirectoryById } from "@/data/countryDirectory";

interface CommitteePanelProps {
  committee: CommitteeInfo;
  configuration: CommitteeConfiguration;
  onConfigurationChange: (configuration: CommitteeConfiguration) => void;
  onAction: (label: string) => void;
}

export function CommitteePanel({
  committee,
  configuration,
  onConfigurationChange,
  onAction,
}: CommitteePanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(countryDirectory);

  function updateSearch(query: string) {
    setSearchQuery(query);
    setSearchResults(searchCountries(query));
  }

  function addCountry(countryId: string) {
    if (configuration.selectedCountryIds.includes(countryId)) return;
    onConfigurationChange({
      ...configuration,
      selectedCountryIds: [...configuration.selectedCountryIds, countryId],
    });
  }

  function removeCountry(countryId: string) {
    onConfigurationChange({
      ...configuration,
      selectedCountryIds: configuration.selectedCountryIds.filter((id) => id !== countryId),
    });
  }

  return (
    <div className="committee-panel">
      <div className="committee-identity">
        <span className="committee-mark">UN</span>
        <div>
          <span>Committee</span>
          <h2>{committee.name}</h2>
        </div>
      </div>

      <div className="committee-status">
        <span><Radio size={13} /> Session status</span>
        <strong>{committee.sessionStatus}</strong>
      </div>

      <div className="committee-detail">
        <CalendarClock size={16} />
        <div>
          <span>Current agenda item</span>
          <p>{committee.agendaItem}</p>
        </div>
      </div>

      <div className="session-updates">
        <span className="section-label">Session updates</span>
        <div className="update-item">
          <span className="update-dot" />
          <div><strong>Speaker recognised</strong><small>United States delegation · 2 min ago</small></div>
        </div>

        <div className="committee-config">
          <span className="section-label">Committee configuration</span>
          <label>
            <span>Committee type</span>
            <select
              value={configuration.committeeType}
              onChange={(event) => onConfigurationChange({
                ...configuration,
                committeeType: event.target.value as CommitteeType,
              })}
            >
              <option value="security-council">Security Council</option>
              <option value="general-assembly">General Assembly</option>
              <option value="crisis-council">Crisis Council</option>
              <option value="regional">Regional Committee</option>
              <option value="custom">Custom Committee</option>
            </select>
          </label>
          <label>
            <span>Search countries</span>
            <input
              value={searchQuery}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Name or ISO code"
            />
          </label>
          <div className="country-search-results">
            {searchResults.slice(0, 8).map((country) => {
              const selected = configuration.selectedCountryIds.includes(country.id);
              return (
                <button
                  type="button"
                  key={country.id}
                  onClick={() => selected ? removeCountry(country.id) : addCountry(country.id)}
                  aria-label={`${selected ? "Remove" : "Add"} ${country.officialName}`}
                >
                  <span>{country.flagIdentifier}</span>
                  <strong>{country.officialName}</strong>
                  {selected ? <X size={12} /> : <Plus size={12} />}
                </button>
              );
            })}
          </div>
          <div className="configured-countries">
            <span>{configuration.selectedCountryIds.length} participating countries</span>
            {configuration.selectedCountryIds.slice(0, 8).map((countryId) => {
              const country = countryDirectoryById.get(countryId);
              return country ? <small key={countryId}>{country.alpha3}</small> : null;
            })}
          </div>
        </div>
        <div className="update-item">
          <span className="update-dot" />
          <div><strong>Open debate commenced</strong><small>Presiding Chair · 8 min ago</small></div>
        </div>
        <div className="update-item">
          <span className="update-dot" />
          <div><strong>Agenda adopted</strong><small>Committee Secretariat · 14 min ago</small></div>
        </div>
      </div>

      <button type="button" className="committee-document" onClick={() => onAction("Committee documents opened")}>
        <ScrollText size={16} />
        <span>View committee documents</span>
      </button>
    </div>
  );
}
