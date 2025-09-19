import React from "react";

interface TermSectionProps {
  number: number;
  title: string;
  points: string[];
}

// Component for each terms section
const TermSection = ({ number, title, points }: TermSectionProps) => (
  <div className="mb-2">
    <h3 className="font-bold text-[var(--foreground)] text-sm">
      {number}. {title}
    </h3>
    <ul className="ml-4 mt-1 space-y-1">
      {points.map((point, index) => (
        <li key={index} className="text-xs text-[var(--muted-foreground)]">
          • {point}
        </li>
      ))}
    </ul>
  </div>
);

// Main terms component
export default function TermsAndConditions() {
  const termsSections = [
    {
      number: 1,
      title: "Voluntary Participation",
      points: [
        "Participation in this program is entirely voluntary.",
        "All employees retain the full right to decide whether to take part, without any obligation or pressure.",
        "The program is designed solely as a recreational incentive to enhance workplace engagement.",
        "Employees may raise concerns or questions about the program at any time with their direct supervisor or the Company.",
        "Any employee may choose to withdraw from the program at their sole discretion. Such withdrawal will not result in any form of criticism, penalty, or adverse treatment.",
      ],
    },
    {
      number: 2,
      title: "Data Collection & Privacy",
      points: [
        "The program tracks work-related metrics (e.g., number of Shipments/ Data Entry, Task Timeliness %) solely to evaluate performance within the gamification system.",
        "All data is handled in accordance with the Company Privacy Policy.",
      ],
    },
    {
      number: 3,
      title: "Rewards & Rankings",
      points: [
        "Top performers may receive non-cash rewards (e.g., vouchers).",
        "Rankings are based on objective criteria and are updated daily.",
        "The company's decisions on rewards and data interpretation are final.",
      ],
    },
    {
      number: 4,
      title: "Transparency & Control",
      points: [
        "You may opt out anytime by informing and obtaining approval from your Line Manager. Past data will remain anonymized.",
        "Disputes (if any) must be submitted to the Local Admin via email.",
      ],
    },
    {
      number: 5,
      title: "Company Disclaimer",
      points: [
        "This program does not constitute or imply any modification to any employee’s employment contract, nor does it affect or alter any terms related to compensation, benefits, performance evaluation criteria, or other employment conditions.",
        "In the event that this program is deemed not acceptable or recognizable under any applicable local laws or regulations, the Company reserves the right to immediately suspend or terminate the program in the relevant jurisdiction without incurring any liability or adverse consequences.",
        "The Company reserves the right to terminate this program at any time at its sole discretion. Notice of such termination will be provided to employees via email.",
        "The Company also reserves the right to amend or revoke the program, in whole or in part, in the event of any ambiguity, incompleteness, or inaccuracy in its content or implementation.",
      ],
    },
  ];

  return (
    <div className="max-h-[60vh] overflow-y-auto pr-2">
      {termsSections.map((section) => (
        <TermSection key={section.number} {...section} />
      ))}
    </div>
  );
}
