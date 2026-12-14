import { APPOINTMENTS_CSS } from "../appointments-widget-styles.ts";
import { APPOINTMENTS_SCRIPT, AppointmentsBox, MyAppointmentsLink } from "../appointments-widget.tsx";
import type { BookingData } from "../booking-types.ts";
import { SectionShell } from "../primitives.tsx";
import { useStaticRender } from "../render-mode.tsx";
import { useShopCatalog } from "../shop-catalog.tsx";
import type { SectionOf } from "../types.ts";

const HEADING = "Book an appointment";
const TEXT = "Choose a date, then a time. Times are India time.";
const MY_LINK = "My appointments";

/** Sample month for the editor: the live page loads the real open times. */
const PREVIEW_OPEN = new Set([3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26]);
const PREVIEW_TIMES = [
  { group: "Morning", times: ["10:00 am", "10:30 am", "11:00 am"] },
  { group: "Afternoon", times: ["2:00 pm", "2:30 pm"] },
  { group: "Evening", times: ["5:00 pm"] },
];

function BookingPreview({ data }: { data: BookingData }) {
  const stacked = data.variant === "stacked";
  return (
    <div className={`wb-appt is-public is-${stacked ? "stacked" : "split"}`}>
      <style dangerouslySetInnerHTML={{ __html: APPOINTMENTS_CSS }} />
      <section className="wb-appt-card">
        <div className="wb-appt-head">
          <div>
            <h2 className="wb-appt-title">{data.heading?.trim() || HEADING}</h2>
            <p className="wb-appt-sub">{data.text?.trim() || TEXT}</p>
          </div>
          {(data.myLinkLabel ?? MY_LINK).trim() && <MyAppointmentsLink href="#" label={(data.myLinkLabel ?? MY_LINK).trim()} />}
        </div>
        <ol className="wb-appt-steps">
          <li className="is-done"><b>1</b>Date</li>
          <li className="is-on"><b>2</b>Time</li>
          <li><b>3</b>Confirm</li>
        </ol>
        <div className="wb-appt-grid">
          <div>
            <div className="wb-appt-month">
              <span className="wb-appt-nav" aria-hidden>‹</span>
              <strong>Sample month</strong>
              <span className="wb-appt-nav" aria-hidden>›</span>
            </div>
            <div className="wb-appt-cal">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <span key={day} className="wb-appt-wd">{day}</span>
              ))}
              {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
                <span key={day} className={`wb-appt-day${PREVIEW_OPEN.has(day) ? " is-open" : ""}${day === 10 ? " is-on" : ""}`}>{day}</span>
              ))}
            </div>
            <p className="wb-appt-legend"><i aria-hidden="true" /> Dates with open times</p>
          </div>
          <div>
            <p className="wb-appt-dayhead">Thursday, 10th</p>
            {PREVIEW_TIMES.map((group) => (
              <div key={group.group} className="wb-appt-group">
                <h4>{group.group}</h4>
                <div className="wb-appt-times">
                  {group.times.map((time) => (
                    <span key={time} className={`wb-appt-time${time === "10:30 am" ? " is-on" : ""}`}>{time}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="wb-appt-signin">Preview: the published page shows your real open times from Appointments → Time slots.</p>
      </section>
    </div>
  );
}

/**
 * "Booking calendar": the website's open appointment times for every visitor. Signing in is asked for only
 * when they book; they come back here with the time still picked. Rescheduling and cancelling stay in the account.
 */
export default function BookingSection({ section }: { section: SectionOf<"booking"> }) {
  const catalog = useShopCatalog();
  const data = section.data;
  // Published pages (and the HTML export) render statically; only the editor shows the sample month,
  // so a template's booking section never shows sample times to real visitors.
  const live = useStaticRender() || Boolean(catalog?.live);
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-booking" label={data.heading || HEADING}>
      {live && catalog?.appointments && catalog.websiteId ? (
        <>
          <AppointmentsBox
            publicSite={{
              websiteId: catalog.websiteId,
              loginHref: catalog.authHref || "/login",
              accountHref: catalog.accountHref || "/account",
              heading: data.heading,
              text: data.text,
              myLinkLabel: data.myLinkLabel ?? MY_LINK,
              variant: data.variant,
            }}
          />
          <script dangerouslySetInnerHTML={{ __html: APPOINTMENTS_SCRIPT }} />
        </>
      ) : live ? (
        <div className="wb-appt is-public is-stacked">
          <style dangerouslySetInnerHTML={{ __html: APPOINTMENTS_CSS }} />
          <section className="wb-appt-card">
            <h2 className="wb-appt-title">{data.heading?.trim() || HEADING}</h2>
            <p className="wb-appt-sub">Online booking isn't open right now. Please contact us to book.</p>
          </section>
        </div>
      ) : (
        <BookingPreview data={data} />
      )}
    </SectionShell>
  );
}
