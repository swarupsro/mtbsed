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
      id: "security-analyst-placeholder",
      name: "Security Analyst",
      email: "security-analyst@internal.local",
      roles: ["security-team"]
    }
  };
}

export function isSecurityTeamUser(session: AuthSession): boolean {
  return session.user.roles.includes("security-team");
}
