import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/components/roles";

export const Route = createFileRoute("/register")({
  component: function RegisterPage() {
    return <RoleGate initial="register" />;
  },
});
