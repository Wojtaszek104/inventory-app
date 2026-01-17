export type User = {
  id: string;
  email: string;
  name: string;
  user_metadata: {
    role: string;
  };
};

export type SessionStore = {
  token: any;
  date: number;
  user?: User | never;
  isSessionLoaded: boolean;
};
