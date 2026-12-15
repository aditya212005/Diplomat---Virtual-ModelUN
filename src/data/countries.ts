import type { Delegate, DelegateAssignment } from "@/types/delegate";
import { countryDirectoryById } from "@/data/countryDirectory";

export const delegateAssignments: DelegateAssignment[] = [
  { id: "us-delegate", countryId: "us", delegateName: "Amb. Evelyn Mercer", status: "online", position: "Permanent Representative", isSpeaking: true },
  { id: "gb-delegate", countryId: "gb", delegateName: "Amb. Charles Beaumont", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "fr-delegate", countryId: "fr", delegateName: "Amb. Marie Laurent", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "ru-delegate", countryId: "ru", delegateName: "Amb. Dmitri Volkov", status: "offline", position: "Permanent Representative", isSpeaking: false },
  { id: "cn-delegate", countryId: "cn", delegateName: "Amb. Li Wei", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "jp-delegate", countryId: "jp", delegateName: "Amb. Hana Mori", status: "online", position: "Deputy Permanent Representative", isSpeaking: false },
  { id: "br-delegate", countryId: "br", delegateName: "Amb. Rafael Costa", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "in-delegate", countryId: "in", delegateName: "Amb. Kavya Raman", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "au-delegate", countryId: "au", delegateName: "Amb. Olivia Hayes", status: "offline", position: "Deputy Permanent Representative", isSpeaking: false },
  { id: "za-delegate", countryId: "za", delegateName: "Amb. Thandi Nkosi", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "mx-delegate", countryId: "mx", delegateName: "Amb. Sofia Ramirez", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "ke-delegate", countryId: "ke", delegateName: "Amb. Daniel Mwangi", status: "offline", position: "Deputy Permanent Representative", isSpeaking: false },
  { id: "de-delegate", countryId: "de", delegateName: "Amb. Lukas Wagner", status: "online", position: "Permanent Representative", isSpeaking: false },
  { id: "ng-delegate", countryId: "ng", delegateName: "Amb. Emeka Okafor", status: "online", position: "Deputy Permanent Representative", isSpeaking: false },
];

export function buildDelegates(countryIds: string[]): Delegate[] {
  return countryIds.flatMap((countryId) => {
    const country = countryDirectoryById.get(countryId);
    if (!country) return [];
    const assignment = delegateAssignments.find((delegate) => delegate.countryId === countryId);
    return [{
      id: assignment?.id ?? `${countryId}-unassigned`,
      countryId,
      countryCode: country.alpha3,
      countryName: country.officialName,
      flag: country.flagIdentifier,
      delegateName: assignment?.delegateName ?? "Seat unassigned",
      status: assignment?.status ?? "offline",
      position: assignment?.position ?? "No delegate assigned",
      isSpeaking: assignment?.isSpeaking ?? false,
      isAssigned: Boolean(assignment),
    }];
  });
}

export const delegates = buildDelegates([
  "us", "gb", "fr", "ru", "cn", "jp", "br", "in", "au", "za", "mx", "ke", "de", "eg", "ng",
]);
