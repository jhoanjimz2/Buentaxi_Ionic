export interface LoginDriver {
  identity_number: string;
  password:        string;
}
export interface UserDriver {
  id:                string;
  identity_number:   string;
  name:              string;
  email:             string;
  phone:             string;
  email_verified_at: null;
  otp_code:          null;
  created_at:        Date;
  updated_at:        Date;
  deleted_at:        null;
  token:             string;
  roles:             string[];
  profile_picture:   string;
}
