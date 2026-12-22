export interface User {
  username: string;
  password: string;
}

export const standardUser: User = {
  username: 'standard_user',
  password: 'secret_sauce',
};

export const lockedOutUser: User = {
  username: 'locked_out_user',
  password: 'secret_sauce',
};