/**
 * How visitors reach me. Used by the dashboard's contact icons and the
 * sidebar's "Book a meeting" button. Leave a value empty to grey out its icon.
 */
const contact = {
  // International format, e.g. "+2348012345678"
  phone: "+2348109945441",
  email: "techymuideen@gmail.com",
  // A booking page, e.g. a Calendly or Cal.com link
  booking: "https://cal.com/muideen-popoola-bdwb3u/30min",
};

export const phoneLink = contact.phone
  ? `tel:${contact.phone.replace(/[^\d+]/g, "")}`
  : "";
export const emailLink = contact.email ? `mailto:${contact.email}` : "";
export const bookingLink = contact.booking;

export default contact;
