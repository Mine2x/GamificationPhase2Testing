import { ChartType, PluginOptionsByType } from "chart.js";
import { SliceIconPluginOptions } from "../app/path/to/SliceIconPlugin";

declare module "chart.js" {
  interface PluginOptionsByType<TType extends ChartType> {
    sliceIconPlugin?: SliceIconPluginOptions;
  }
}
