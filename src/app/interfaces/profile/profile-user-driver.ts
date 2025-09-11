export interface ProfileUserDriver {
  id?:                     string;
  identity_number?:        string;
  name?:                   string;
  email?:                  string;
  phone?:                  string;
  email_verified_at?:      null;
  otp_code?:               null;
  created_at?:             Date;
  updated_at?:             Date;
  deleted_at?:             null;
  profile_picture?:        string;
  last_active_activation?: null;
}
