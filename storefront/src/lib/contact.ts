export const contact = {
  phoneDisplay: "99461 85013",
  phoneHref: "tel:+919946185013",
  email: "afsalhamza@entraineduhub.com",
  address: "Building No. 46, 100/C, Veemboor–Mariyad School Road, Manjeri, Malappuram, Kerala 676122",
};

const mapQuery = encodeURIComponent(contact.address);
export const mapUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
export const mapEmbedUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
