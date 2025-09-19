"use client";

import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import CustomSpinner from "@/components/customspinner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TermsAndConditions from "./TermsAndConditions";
import { Badge } from "@/components/ui/badge";
import { ENV } from "@/lib/constants";

export default function SignInPage() {
  // Log in logic
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsDialogOpen, setTermsDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [env, setEnv] = useState("");

  // router
  const router = useRouter();

  // load env on mount
  useEffect(() => {
    setEnv(ENV);
  }, []);

  const toggleTermsSelection = () => {
    setTermsAccepted((prev) => !prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: "/",
    });

    // If failed to sign in, show error
    if (res?.error) {
      setError(res.error);
    } else {
      router.push("/");
    }
    setLoading(false);
  };

  return (
    <div className="relative min-h-screen px-4">
      {/* background image layer */}
      <div className="absolute inset-0 bg-[url('/auth/bg-image.png')] bg-cover bg-center opacity-85" />

      {/* sign in card */}
      <div className="relative flex top-24 justify-start">
        <Card className="max-w-md w-full bg-[var(--card)]/75 rounded-2xl shadow-lg ml-16">
          <CardHeader className="pb-0">
            <img src="/auth/login-logo.png" />
            <CardTitle className="text-2xl font-bold mt-2 text-[var(--foreground)] flex items-center gap-2">
              Sign In
              {env && <Badge variant="secondary">{env}</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <p className="mb-4 text-sm text-[var(--destructive)]">{error}</p>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-[var(--foreground)]">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="border-[var(--foreground)]"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="password" className="text-[var(--foreground)]">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="border-[var(--foreground)]"
                />
              </div>

              <div className="flex items-center space-x-2 text-sm text-[var(--foreground)]">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={toggleTermsSelection}
                  className="border-[var(--foreground)]"
                />
                <Label htmlFor="terms" className="cursor-pointer">
                  I agree to the{" "}
                  <span
                    className="text-[var(--primary)] font-bold hover:underline cursor-pointer"
                    onClick={() => setTermsDialogOpen(true)}
                  >
                    terms and conditions
                  </span>
                </Label>
              </div>

              <div className="flex flex-col space-y-2 items-center">
                <Button
                  type="submit"
                  className="w-full hover:cursor-pointer bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={loading || !termsAccepted}
                >
                  {loading ? <CustomSpinner /> : "Sign In"}
                </Button>
                <Link
                  href="/auth/forgot-password"
                  className="text-sm text-[var(--foreground)] hover:underline hover:decoration-black"
                >
                  Forgot your password?
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Terms and conditions dialog */}
      <Dialog open={termsDialogOpen} onOpenChange={setTermsDialogOpen}>
        <DialogContent className="w-[70rem]">
          <DialogHeader>
            <DialogTitle>4PL Gamification Terms and Conditions</DialogTitle>
            <DialogDescription>
              By participating, I agree to the following:
            </DialogDescription>
          </DialogHeader>
          <TermsAndConditions />
          <DialogFooter>
            <Button variant="outline" onClick={() => setTermsDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <img
        src="/general/hellmann-logo.png"
        className="absolute top-8 right-2 w-30"
        alt="Hellmann Logo"
      />
    </div>
  );
}
