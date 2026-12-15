export type MockNotificationKind = "info" | "success" | "warning";

export interface MockNotification {
  id: number;
  kind: MockNotificationKind;
  message: string;
}
