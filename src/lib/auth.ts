export interface AuthSession {
  authenticated: boolean;
  provider: "placeholder" | "microsoft-entra-id";
  user: {
    id: string;
    name: string;
    email: string;
    roles: string[];
  };
}

export async function getCurrentSession(): Promise<AuthSession> {
  return {
    authenticated: true,
    provider: "placeholder",
    user: {
      id: "security-engineering-placeholder",
      name: "Security Engineering Analyst",
      email: "security-analyst@internal.local",
      roles: ["security-engineering"]
    }
  };
}

export function isSecurityEngineeringUser(session: AuthSession): boolean {
  return session.user.roles.includes("security-engineering");
}
