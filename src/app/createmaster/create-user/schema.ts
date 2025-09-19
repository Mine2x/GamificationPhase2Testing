import { validatePassword } from "@/lib/utils";
import { z } from "zod";

export const createUserSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters long"),
    shortname: z.string().min(2, "Short name must be at least 2 characters long"),
    email: z.string().email("Please enter a valid email address"),
    // check password with validatePassword function
    password: z.string().min(1, "Password is required"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    selectedAvatarName: z.string().min(1, "Please select an avatar"),
    selectedRole: z.string(),
    userLeaderBoardIsIncluded: z.enum(["Y", "N"]),
    organizationName: z.string().optional(),
    selectedTeams: z.string().min(1, "Please select at least one team"),
    selectedTeamsUsernames: z
      .string()
      .min(1, "Please provide usernames for all selected teams"),
  })
  .check((ctx) => {
    const { password, confirmPassword } = ctx.value;
    const errors = validatePassword(password, confirmPassword);
    errors.forEach((message) => {
      ctx.issues.push({
        code: "custom",
        input: ctx.value.password,
        path:
          message === "Passwords do not match"
            ? ["confirmPassword"]
            : ["password"],
        message,
      });
    });
  });

export type CreateUserFormData = z.infer<typeof createUserSchema>;
