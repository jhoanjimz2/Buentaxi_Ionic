export interface AboutUsResponse {
    conductor: AboutUsItem[];
    pasajero:  AboutUsItem[];
}

export interface AboutUsItem {
    text: string;
    icon: string;
}
