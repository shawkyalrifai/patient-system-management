export interface DecodedUser {
  username: string;
  roles: string[];
  exp: number;
  iat: number;
}
