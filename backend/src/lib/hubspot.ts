import { Client } from "@hubspot/api-client";
import { config } from "../config";

export const hubspotClient = new Client({
  accessToken: config.HUBSPOT_ACCESS_TOKEN,
});
