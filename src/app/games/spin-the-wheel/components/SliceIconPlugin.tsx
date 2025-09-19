import { Chart, Plugin } from "chart.js";
import { renderToStaticMarkup } from "react-dom/server";
import { SliceDatum } from "./spinData";
import { JSX } from "react";

interface SliceIconPluginOptions {
  datasetValues: SliceDatum[];
  sliceIcons: Record<string, JSX.Element>;
}

export const sliceIconPlugin: Plugin<"doughnut"> = {
  id: "sliceIconPlugin",

  afterDatasetDraw(chart: Chart, _args, options: SliceIconPluginOptions) {
    if (!options || !options.datasetValues || !options.sliceIcons) return;
    const { datasetValues, sliceIcons } = options;
    const ctx = chart.ctx;
    const meta = chart.getDatasetMeta(0);
    const centerSize = Math.min(chart.width, chart.height) * 0.15;
    const fontSize = Math.floor(centerSize * 0.3);

    // Text styling
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${fontSize}px sans-serif`;
    ctx.fillStyle = "black";
    // Add drop shadow for the font
    ctx.shadowColor = "rgba(255, 215, 0, 0.8)"; // gold
    ctx.shadowBlur = 8;
    // ...existing code...
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 2;

    meta.data.forEach((arcElement: any, idx: number) => {
      // --- 1. Calculate Slice Geometry (with clearer names) ---
      const sliceAngle = (arcElement.startAngle + arcElement.endAngle) / 2;
      const sliceRadius = (arcElement.outerRadius + arcElement.innerRadius) / 2;
      const sliceCenterX = arcElement.x + Math.cos(sliceAngle) * sliceRadius;
      const sliceCenterY = arcElement.y + Math.sin(sliceAngle) * sliceRadius;

      // --- 2. Prepare Image Source ---
      const iconJSX = sliceIcons[datasetValues[idx].type];
      if (!iconJSX) return; // Skip if no icon is defined

      let imgSrc: string;
      if (iconJSX.type === "img") {
        imgSrc = iconJSX.props.src;
      } else {
        const svgString = renderToStaticMarkup(iconJSX);
        imgSrc = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
      }
      const img = new window.Image();
      img.src = imgSrc;

      // --- 3. Define Drawing Logic ---
      const drawIconAndLabel = () => {
        ctx.save();
        // Move origin to the center of the slice
        ctx.translate(sliceCenterX, sliceCenterY);
        // Rotate canvas to align with the slice
        ctx.rotate(sliceAngle + Math.PI / 2);

        // --- Position Adjustments ---
        const iconSize = Math.min(chart.width, chart.height) * 0.12;
        // Define vertical offsets from the slice's center point (along the rotated Y-axis)
        // Negative values move "up" (outwards from the chart center)
        // Positive values move "down" (inwards toward the chart center)
        const iconYOffset = -iconSize * 0.9; // Position the icon further out
        const labelYOffset = iconSize * 0.4; // Position the label further in, below the icon

        // Draw icon, centered on its offset point
        ctx.drawImage(
          img,
          -iconSize / 2, // Center horizontally
          iconYOffset - iconSize / 2, // Center vertically
          iconSize,
          iconSize
        );

        // Draw label
        const labelText = datasetValues[idx].iconLabel;
        const lines = labelText.split("\\n"); // Split the label by newline characters
        const lineHeight = fontSize * 1.2; // Set line height relative to font size

        // Calculate the starting Y position to center the whole text block
        const totalTextHeight = lines.length * lineHeight;
        const startY = labelYOffset - totalTextHeight / 2 + lineHeight / 2;

        lines.forEach((line, lineIndex) => {
          const currentY = startY + lineIndex * lineHeight;
          ctx.fillText(line, 0, currentY);
        });

        ctx.restore();
      };

      // --- 4. Draw when image is ready ---
      img.onload = drawIconAndLabel;
      if (img.complete) drawIconAndLabel();
    });
  },
};
