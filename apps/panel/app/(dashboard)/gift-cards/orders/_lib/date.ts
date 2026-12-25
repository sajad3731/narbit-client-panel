import moment from "jalali-moment";

/** The API sends UTC without an offset; bare, it would parse as local time. */
const HAS_OFFSET = /(Z|[+-]\d{2}:?\d{2})$/i;

export function formatOrderDate(iso: string): string {
  try {
    return moment(HAS_OFFSET.test(iso) ? iso : `${iso}Z`)
      .locale("fa")
      .format("jD jMMMM jYYYY، HH:mm");
  } catch {
    return iso;
  }
}

/** `1405/08/04 – 13:24`: the compact stamp order details use. Latin digits. */
export function formatOrderStamp(iso: string): string {
  try {
    return moment(HAS_OFFSET.test(iso) ? iso : `${iso}Z`)
      .locale("en")
      .format("jYYYY/jMM/jDD – HH:mm");
  } catch {
    return iso;
  }
}
