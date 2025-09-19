import { getSystemConstants } from "@/lib/constants";

export interface SliceDatum {
  value: number;
  color: string;
  type: string;
  quantity: number | null;
  weight: number;
  iconLabel: string;
  dbName?: string;
  winningText: string;
  winningSubtitle: string;
}

// Use this to generate datasetValues with weights and cumulative weights
export async function buildSpinData(): Promise<{
  datasetValues: SliceDatum[];
  cumulativeWeights: number[];
}> {
  // SYSTEM_CONSTANTS and load in constants to get weights
  const constants = await getSystemConstants();

  const baseSlices: Omit<SliceDatum, "weight">[] = [
    {
      value: 1,
      color: "#F5354A",
      type: String(constants.SPIN_WHEEL_PRIZE_ITEM_TYPE_01.value),
      quantity: Number(constants.SPIN_WHEEL_PRIZE_ITEM_QUANTITY_01.value),
      iconLabel: String(constants.SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_01.value),
      dbName: String(constants.SPIN_WHEEL_PRIZE_ITEM_DB_NAME_01.value),
      winningText: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_01.value
      ),
      winningSubtitle: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_01.value
      ),
    },
    {
      value: 1,
      color: "#B837EC",
      type: String(constants.SPIN_WHEEL_PRIZE_ITEM_TYPE_02.value),
      quantity: Number(constants.SPIN_WHEEL_PRIZE_ITEM_QUANTITY_02.value),
      iconLabel: String(constants.SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_02.value),
      winningText: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_02.value
      ),
      winningSubtitle: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_02.value
      ),
    },
    {
      value: 1,
      color: "#37BA88",
      type: String(constants.SPIN_WHEEL_PRIZE_ITEM_TYPE_03.value),
      quantity: Number(constants.SPIN_WHEEL_PRIZE_ITEM_QUANTITY_03.value), // since we are adding to multiplier, default is already 1
      iconLabel: String(constants.SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_03.value),
      dbName: String(constants.SPIN_WHEEL_PRIZE_ITEM_DB_NAME_03.value),
      winningText: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_03.value
      ),
      winningSubtitle: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_03.value
      ),
    },
    {
      value: 1,
      color: "#F5354A",
      type: String(constants.SPIN_WHEEL_PRIZE_ITEM_TYPE_04.value),
      quantity: Number(constants.SPIN_WHEEL_PRIZE_ITEM_QUANTITY_04.value),
      iconLabel: String(constants.SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_04.value),
      dbName: String(constants.SPIN_WHEEL_PRIZE_ITEM_DB_NAME_04.value),
      winningText: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_04.value
      ),
      winningSubtitle: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_04.value
      ),
    },
    {
      value: 1,
      color: "#B837EC",
      type: String(constants.SPIN_WHEEL_PRIZE_ITEM_TYPE_05.value),
      quantity: null,
      iconLabel: String(constants.SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_05.value),
      dbName: String(constants.SPIN_WHEEL_PRIZE_ITEM_DB_NAME_05.value),
      winningText: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_05.value
      ),
      winningSubtitle: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_05.value
      ),
    },
    {
      value: 1,
      color: "#37BA88",
      type: String(constants.SPIN_WHEEL_PRIZE_ITEM_TYPE_06.value),
      quantity: Number(constants.SPIN_WHEEL_PRIZE_ITEM_QUANTITY_06.value),
      iconLabel: String(constants.SPIN_WHEEL_PRIZE_ITEM_ICON_LABEL_06.value),
      dbName: String(constants.SPIN_WHEEL_PRIZE_ITEM_DB_NAME_06.value),
      winningText: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_TEXT_06.value
      ),
      winningSubtitle: String(
        constants.SPIN_WHEEL_PRIZE_ITEM_WINNING_SUBTITLE_06.value
      ),
    },
  ];

  // Map type to weight
  const weightMap: Record<string, number> = {
    KEY: Number(constants.SPIN_WHEEL_PRIZE_WEIGHT_01.value),
    EMPTY: Number(constants.SPIN_WHEEL_PRIZE_WEIGHT_02.value),
    "5 SYSTEM COINS": Number(constants.SPIN_WHEEL_PRIZE_WEIGHT_03.value),
    "10 SYSTEM COINS": Number(constants.SPIN_WHEEL_PRIZE_WEIGHT_04.value),
    "2X COIN RUSH": Number(constants.SPIN_WHEEL_PRIZE_WEIGHT_05.value),
    "3X MEGA BOOM": Number(constants.SPIN_WHEEL_PRIZE_WEIGHT_06.value),
  };

  // Map baseSlices to datasetValues with weights
  const datasetValues = baseSlices.map((slice) => ({
    ...slice,
    weight: weightMap[slice.type],
  }));

  // Create weights object for pickWeightedRandom
  const baseWeights = datasetValues.map((i) => i.weight);
  const cumulativeWeights = [...baseWeights];
  for (let i = 1; i < baseWeights.length; i++) {
    cumulativeWeights[i] += cumulativeWeights[i - 1];
  }

  return { datasetValues, cumulativeWeights };
}
