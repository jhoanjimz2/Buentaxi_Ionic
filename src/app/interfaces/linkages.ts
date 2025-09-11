export interface RespLinkages {
    status:  string;
    data:    Linkages[];
    message: string;
}

export interface Linkages {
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
    company:           Company;
    vehicle:           Vehicle;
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
