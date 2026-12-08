import { defineCliConfig } from "sanity/cli";
import { projectId, dataset } from "./project";

export default defineCliConfig({
  api: { projectId, dataset },
  // Your admin page will be at https://eatryte.sanity.studio (change the name if it is taken)
  studioHost: "eatryte",
});
