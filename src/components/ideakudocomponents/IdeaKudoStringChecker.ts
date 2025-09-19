import { Constants } from "@/types/constant";

export const isValidIdeaKudoString = (
  isIdea: boolean,
  addStr: string,
  constants: Constants
): { status: boolean; error?: string } => {
  if (isIdea) {
    if (addStr.length > Number(constants.IDEA_STRING_MAX_CHAR.value)) {
      return {
        status: false,
        error: "Invalid Idea: Idea string is too long (>300 characters).",
      };
    }
  } else {
    if (addStr.length > Number(constants.IDEA_STRING_MAX_CHAR.value)) {
      return {
        status: false,
        error: "Invalid Kudos: Kudos string is too long (>300 characters).",
      };
    }
  }
  const words = addStr.trim().split(/\s+/); // split by spaces
  for (const word of words) {
    if (word.length > 20) {
      if (isIdea) {
        return {
          status: false,
          error:
            "Invalid Idea: A word should not be longer than 20 characters).",
        };
      } else {
        return {
          status: false,
          error:
            "Invalid Kudos: A kudos should not be longer than 20 characters).",
        };
      }
    }
  }
  return { status: true }; // all words are valid, return true;
};
