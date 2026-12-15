export interface RealtimeServicePlaceholder {
  transport: "websocket";
  status: "not-configured";
}

export const websocketPlaceholder: RealtimeServicePlaceholder = {
  transport: "websocket",
  status: "not-configured",
};
