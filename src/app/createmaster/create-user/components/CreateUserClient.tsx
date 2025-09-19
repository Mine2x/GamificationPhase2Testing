"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { User } from "next-auth";
import type { Avatar } from "@/types/avatar";
import { useConstants } from "@/app/providers/ConstantsContext";
import { TeamsCombobox } from "./TeamsCombobox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createUserSchema, type CreateUserFormData } from "../schema";
import { createUserAccount } from "../actions";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  UserIcon,
  Users,
  Building2,
  AlertCircle,
  Loader2,
  Mail,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Team } from "@/app/api/auth/auth";

export default function CreateUserClient({
  user,
}: {
  user: User & { teams: Team[] };
}) {
  const router = useRouter();
  const constants = useConstants();
  const IS_SYSTEM_ADMIN =
    user?.role === constants.ROLE_MAP_SYSTEM_ADMIN.value || false;

  // State for multi-step form UI
  const [formStep, setFormStep] = useState(1);
  const MAX_STEPS = 3;
  const progress = (formStep / MAX_STEPS) * 100;

  // State for avatars
  const [allAvatars, setAllAvatars] = useState<Avatar[]>([]);
  const [avatarsLoading, setAvatarsLoading] = useState(true);
  const lastMessageRef = useRef("");
  const submissionCountRef = useRef(0);
  const lastProcessedSubmissionRef = useRef(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // useActionState hook to connect the form to the server action
  const [state, formAction] = useActionState(createUserAccount, {
    success: false,
    message: "",
    errors: {},
  });

  // React Hook Form setup
  const form = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      shortname: "",
      email: "",
      password: "",
      confirmPassword: "",
      selectedAvatarName: "",
      selectedRole: String(constants.ROLE_MAP_USER.value),
      userLeaderBoardIsIncluded: "Y",
      organizationName: "",
      selectedTeams: "[]",
      selectedTeamsUsernames: "[]",
    },
  });

  // Handle form submission response
  useEffect(() => {
    // Only process if there's a message and this submission hasn't been processed yet
    if (
      state.message &&
      lastProcessedSubmissionRef.current < submissionCountRef.current
    ) {
      setIsSubmitting(false);
      lastProcessedSubmissionRef.current = submissionCountRef.current;

      if (state.success) {
        // Reset form state on success
        setFormStep(1);
        form.reset();
        toast.success(state.message);
      } else {
        toast.error(state.message);
      }
    }
  }, [state, form]);

  // Load avatars on mount
  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        const res = await fetch("/api/assets/list?dir=avatars");
        const data = await res.json();
        setAllAvatars(data);
      } catch (error) {
        console.error("Failed to load avatars:", error);
        toast.error("Failed to load avatars");
      } finally {
        setAvatarsLoading(false);
      }
    };
    fetchAvatars();
  }, []);

  // Modified onSubmit function
  const onSubmit = (data: CreateUserFormData) => {
    // This should ONLY handle final submission
    if (formStep < MAX_STEPS) {
      // Prevent submission if not on final step
      return false;
    }

    setIsSubmitting(true);
    // Increment submission counter for this attempt
    submissionCountRef.current += 1;

    const formData = new FormData();

    // Append all form data to the FormData object
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value || "");
    });

    formData.append("User_LeaderBoard_Is_Included", data.userLeaderBoardIsIncluded);

    // Wrap the action call in startTransition
    startTransition(() => {
      formAction(formData);
    });
  };

  // Validation for each step
  const validateStep = async (step: number): Promise<boolean> => {
    switch (step) {
      case 1:
        return await form.trigger([
          "name",
          "shortname",
          "email",
          "password",
          "confirmPassword",
        ]);
      case 2:
        return await form.trigger(["selectedAvatarName"]);
      case 3:
        const teams = JSON.parse(form.getValues("selectedTeams") || "[]");
        const usernames = JSON.parse(
          form.getValues("selectedTeamsUsernames") || "[]"
        );
        return (
          teams.length > 0 &&
          usernames.every((username: string) => username.trim() !== "")
        );
      default:
        return false;
    }
  };

  const handleNext = async () => {
    const isValid = await validateStep(formStep);
    if (isValid) {
      setFormStep((prev) => Math.min(prev + 1, MAX_STEPS));
    }
  };

  const handleBack = () => {
    setFormStep((prev) => Math.max(prev - 1, 1));
  };

  return (
    <div className="container mx-auto px-4 py-8 flex items-center justify-center h-[calc(100vh-80px)]">
      <Card className="w-full max-w-2xl shadow-xl flex flex-col max-h-[calc(100vh-120px)] overflow-auto">
        <CardHeader className="text-center space-y-4">
          <CardTitle className="text-3xl font-bold">Create Account</CardTitle>
          <CardDescription>
            Set up a new user account with teams and permissions
          </CardDescription>

          {/* Progress indicator */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>
                Step {formStep} of {MAX_STEPS}
              </span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step indicators */}
          <div className="flex justify-center space-x-4">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium transition-colors",
                  step < formStep
                    ? "bg-green-500 text-white"
                    : step === formStep
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                )}
              >
                {step < formStep ? <Check className="w-4 h-4" /> : step}
              </div>
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-6 overflow-y-auto flex-1">
          {/* Error/Success Messages */}
          {state.message && !state.success && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form
              // Use the noValidate attribute to prevent browser validation from triggering submit
              noValidate
              onSubmit={(e) => {
                // Only allow submission on final step with Create Account button
                if (formStep < MAX_STEPS) {
                  e.preventDefault();
                  return false;
                }
                form.handleSubmit(onSubmit)(e);
              }}
              className="space-y-6"
              onKeyDown={(e) => {
                // Always prevent form submission when pressing Enter
                if (e.key === "Enter") {
                  e.preventDefault();
                  // Move to next step instead
                  if (formStep < MAX_STEPS) {
                    handleNext();
                  }
                }
              }}
            >
              {/* Step 1: Basic Information */}
              {formStep === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <UserIcon className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold">Basic Information</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Full Name{" "}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Jane Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="shortname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Short Name{" "}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Jane" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <Mail className="w-4 h-4 inline mr-1" />
                            Email Address{" "}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="jane@example.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <Lock className="w-4 h-4 inline mr-1" />
                            Password <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <Lock className="w-4 h-4 inline mr-1" />
                            Confirm Password{" "}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Avatar & Role Selection */}
              {formStep === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <UserIcon className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold">Profile Setup</h3>
                  </div>

                  {/* Avatar Selection */}
                  <FormField
                    control={form.control}
                    name="selectedAvatarName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Select Avatar{" "}
                          <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          {avatarsLoading ? (
                            <div className="flex items-center justify-center py-8">
                              <Loader2 className="w-6 h-6 animate-spin" />
                              <span className="ml-2">Loading avatars...</span>
                            </div>
                          ) : (
                            <ScrollArea className="h-48 w-full border rounded-lg p-4">
                              <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                                {allAvatars.map((avatar) => {
                                  const avatarName = avatar.filename
                                    .split(".")[0]
                                    .toUpperCase();
                                  const isSelected = field.value === avatarName;
                                  return (
                                    <button
                                      key={avatar.filename}
                                      type="button"
                                      onClick={() => field.onChange(avatarName)}
                                      className={cn(
                                        "relative w-16 h-16 rounded-full overflow-hidden border-2 transition-all hover:scale-105",
                                        isSelected
                                          ? "border-primary ring-2 ring-primary/20"
                                          : "border-muted hover:border-primary/50"
                                      )}
                                    >
                                      <img
                                        src={avatar.url || "/placeholder.svg"}
                                        alt={avatar.filename}
                                        className="w-full h-full object-cover"
                                      />
                                      {isSelected && (
                                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                          <Check className="w-4 h-4 text-primary" />
                                        </div>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </ScrollArea>
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-6 items-start">
                    {/* Role Selection (System Admin only) */}
                    {IS_SYSTEM_ADMIN && (
                      <FormField
                        control={form.control}
                        name="selectedRole"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="text-sm">
                              Role <span className="text-destructive">*</span>
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectLabel>Role</SelectLabel>
                                  <SelectItem
                                    value={String(constants.ROLE_MAP_USER.value)}
                                  >
                                    User
                                  </SelectItem>
                                  <SelectItem
                                    value={String(
                                      constants.ROLE_MAP_LOCAL_ADMIN.value
                                    )}
                                  >
                                    Local Admin
                                  </SelectItem>
                                  <SelectItem
                                    value={String(
                                      constants.ROLE_MAP_SYSTEM_ADMIN.value
                                    )}
                                  >
                                    System Admin
                                  </SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {/* User_LeaderBoard_Is_Included */}
                    <FormField
                      control={form.control}
                      name="userLeaderBoardIsIncluded"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel className="text-sm mb-2">Participate In Leaderboard?</FormLabel>
                          <FormControl>
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={field.value === "Y"}
                                onChange={() => field.onChange(field.value === "Y" ? "N" : "Y")}
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <span className="text-sm">
                                {field.value === "Y" ? "Yes" : "No"}
                              </span>
                            </div>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Organization */}
                  <FormField
                    control={form.control}
                    name="organizationName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Building2 className="w-4 h-4 inline mr-1" />
                          Organization (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter organization name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 3: Team Assignment */}
              {formStep === 3 && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <Users className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold">Team Assignment</h3>
                  </div>

                  {/* Team Selection */}
                  <FormField
                    control={form.control}
                    name="selectedTeams"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Select Teams{" "}
                          <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <TeamsCombobox
                            teams={user.teams || []}
                            selected={
                              field.value ? JSON.parse(field.value) : []
                            }
                            onChangeSelectionAction={(newSelection: Team[]) => {
                              const oldSelection = field.value
                                ? JSON.parse(field.value)
                                : [];
                              const oldUsernames = form.getValues(
                                "selectedTeamsUsernames"
                              )
                                ? JSON.parse(
                                  form.getValues("selectedTeamsUsernames")
                                )
                                : [];
                              const newUsernames: string[] = [];

                              newSelection.forEach((team) => {
                                const idx = oldSelection.findIndex(
                                  (t: Team) =>
                                    t.USER_TEAM_NAME === team.USER_TEAM_NAME
                                );
                                newUsernames.push(
                                  idx !== -1 ? oldUsernames[idx] || "" : ""
                                );
                              });

                              field.onChange(JSON.stringify(newSelection));
                              form.setValue(
                                "selectedTeamsUsernames",
                                JSON.stringify(newUsernames)
                              );
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Username inputs for selected teams */}
                  {JSON.parse(form.watch("selectedTeams", "[]")).length > 0 && (
                    <div className="space-y-4">
                      <Separator />
                      <FormLabel>Team Usernames</FormLabel>
                      {JSON.parse(form.watch("selectedTeams", "[]")).map(
                        (team: Team, index: number) => (
                          <div key={team.USER_TEAM_NAME} className="space-y-2">
                            <FormLabel className="text-sm">
                              Username for{" "}
                              <Badge variant="secondary">
                                {team.USER_TEAM_NAME}
                              </Badge>
                            </FormLabel>
                            <Input
                              key={`${team.USER_TEAM_NAME}-input`}
                              defaultValue={
                                JSON.parse(
                                  form.getValues("selectedTeamsUsernames") ||
                                  "[]"
                                )[index] || ""
                              }
                              onChange={(e) => {
                                try {
                                  const usernames = JSON.parse(
                                    form.getValues("selectedTeamsUsernames") ||
                                    "[]"
                                  );
                                  usernames[index] = e.target.value;
                                  form.setValue(
                                    "selectedTeamsUsernames",
                                    JSON.stringify(usernames),
                                    { shouldValidate: true }
                                  );
                                } catch (error) {
                                  console.error(
                                    "Error updating username:",
                                    error
                                  );
                                }
                              }}
                              placeholder="Enter username for this team"
                              required
                            />
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={formStep === 1 || isSubmitting}
                  className={formStep > 1 ? "flex" : "invisible"}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                {formStep < MAX_STEPS ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={isSubmitting}
                    className="ml-auto"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={async () => {
                      if (await validateStep(MAX_STEPS)) {
                        form.handleSubmit(onSubmit)();
                      }
                    }}
                    disabled={isSubmitting}
                    className="ml-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Create Account
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
