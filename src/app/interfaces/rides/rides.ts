import { StatusRide } from "../alerts-ride-acept";

export interface ReqUpdateRide {
  status: StatusRide;
  activation_id: string;
}
export interface ReqSendMessage {
  status: StatusRide;
  message: string;
}

export interface RespGetRide {
  status?:  string;
  data?:    Ride;
  message?: string;
}

export interface RespAllRides {
  status:  string;
  data:    Data;
  message: string;
}

export interface Data {
  current_page:   number;
  data:           Ride[];
  first_page_url: string;
  from:           number;
  last_page:      number;
  last_page_url:  string;
  links:          Link[];
  next_page_url:  null;
  path:           string;
  per_page:       number;
  prev_page_url:  null;
  to:             number;
  total:          number;
}

export interface Ride {
  id?:                             string;
  origin?:                         null;
  destination?:                    null;
  origin_lat?:                     string;
  origin_long?:                    string;
  destination_lat?:                string;
  destination_long?:               string;
  price?:                          number;
  status?:                         StatusRide;
  description_origin?:             string;
  description_destination?:        string;
  recommended_base?:               number;
  recommended_max?:                number;
  proposed_origin_addresses?:      null;
  proposed_destination_addresses?: null;
  driver_feedback?:                null;
  origin_address?:                 string;
  destination_address?:            string;
  payment_type?:                   null;
  passenger_price?:                number;
  created_at?:                     Date;
  activation_id?:                  string;
  conversation_id?:                string;
  conversation?:                   Conversation;
}

export interface Conversation {
  id:                string;
  status:            string;
  start_date:        Date;
  last_message_date: Date;
  created_at:        Date;
  passenger_id:      string;
  passenger:         Passenger;
}

export interface Passenger {
  id:            string;
  phone_number:  string;
  name:          string;
  whatsapp_name: string;
  created_at:    Date;
}

export interface Link {
  url:    null | string;
  label:  string;
  active: boolean;
}
