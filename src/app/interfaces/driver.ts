export interface RespProfileUser {
    status:  string;
    data:    ProfileUser;
    message: null;
}

export interface ProfileUser {
    id:                     string;
    identity_number:        string;
    profile_picture:        string;
    name:                   string;
    email:                  string;
    phone:                  string;
    email_verified_at:      null;
    otp_code:               null;
    created_at:             Date;
    updated_at:             Date;
    deleted_at:             null;
    last_active_activation: LastActiveActivation;
}

export interface LastActiveActivation {
    id:              string;
    latitude:        null;
    longitude:       null;
    status:          string;
    activation_date: null;
    end_date:        null;
    created_at:      Date;
    linkage_id:      string;
    user_id:         string;
    linkage:         Linkage;
    last_ride:       LastRide;
}

export interface LastRide {
    id:            string;
    activation_id: string;
}

export interface Linkage {
    id:                string;
    work_shift:        string;
    sequence_number:   string;
    registration_date: null;
    deletion_date:     null;
    unlinking_date:    null;
    last_renewal_date: Date;
    status:            string;
    created_at:        Date;
    company_id:        string;
    driver_id:         string;
    vehicle_id:        string;
    driver:            Driver;
    vehicle:           Vehicle;
    company:           Company;
}

export interface Company {
    id:            string;
    business_name: string;
    phone_number:  string;
    tax_id:        null;
    email:         null;
    address:       string;
    logo:          null;
    created_at:    Date;
}

export interface Driver {
    id:                  string;
    identity_number:     string;
    phone_number:        string;
    photo_url:           null;
    age:                 string;
    rating:              null;
    company:             null;
    created_at:          Date;
    updated_at:          Date;
    deleted_at:          null;
    user_id:             string;
    otp_code:            null;
    otp_expiry:          null;
    is_verified:         number;
    name:                string;
    license_number:      string;
    license_expiry_date: Date;
}

export interface Vehicle {
    id:                            string;
    license_plate:                 string;
    brand:                         string;
    model:                         string;
    category:                      string;
    created_at:                    Date;
    rcc_number:                    string;
    rce_number:                    string;
    soat_number:                   string;
    operation_card_date:           Date;
    techno_mechanical_number_date: Date;
    techno_mechanical_number:      string;
    techno_mechanical_expiry_date: Date;
    rcc_expiry_date:               Date;
    rce_expiry_date:               Date;
    soat_expiry_date:              Date;
    operation_card_number:         string;
    operation_card_expiry_date:    Date;
}
