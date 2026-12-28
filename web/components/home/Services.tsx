import type { HomeContent } from "@/content/home";
import { vars } from "@/lib/css-vars";
import { Icon, type IconName } from "./Icon";
import { Tile } from "./Tile";

const CHANNEL_ICONS: IconName[] = ["globe", "chat", "mail"];
const CUSTOM_ICONS: IconName[] = ["file", "swap", "flag", "hand", "shop"];
/** The example week: x is a taken slot, new is the one being booked. */
const SLOTS = ["x", "x", "", "x", "x", "", "x", "x", "new", "", "x", "", "x", "x", "x", "x", "x", "", "", "x"];
const WAVE = Array.from({ length: 44 }, (_, n) => Math.round(14 + Math.abs(Math.sin(n * 0.55) * Math.cos(n * 0.21 + 0.4)) * 86));
const STAR = "m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z";

function PipelineCard({ lines: [title, step], moving }: { lines: string[]; moving?: boolean }) {
  return <div className={moving ? "c mv" : "c"}><b>{title}</b><br />{step}</div>;
}

export function Services({ content }: { content: HomeContent["services"] }) {
  const { leads, booking, crm, support, reviews, email, documents, reporting, voice, custom } = content;
  const most = Math.max(...reporting.days.map((d) => d.value));

  return (
    <section className="services band" id="services">
      <div className="wrap">
        <div className="head"><h2>{content.title}</h2><p>{content.text}</p></div>
        <div className="grid">
          <Tile title={leads.title} text={leads.text} span={7} background="var(--night)" colour="#fff">
            <div className="v v1">
              <ul>
                {leads.channels.map((name, i) => <li className="c" key={name}><Icon name={CHANNEL_ICONS[i]} />{name}</li>)}
              </ul>
              <svg viewBox="0 0 100 190" preserveAspectRatio="none" fill="none" stroke="#ff8258" strokeWidth="2.5" vectorEffect="non-scaling-stroke">
                <path className="flow" vectorEffect="non-scaling-stroke" d="M2 32C60 32 40 95 98 95M2 95H98M2 158C60 158 40 95 98 95" />
              </svg>
              <div className="c">
                <b style={{ fontSize: 16 }}>{leads.name}</b>
                <div className="mut">{leads.request}</div>
                <dl>
                  {leads.steps.map(([day, what], i) => (
                    <div key={day}><dt>{day}</dt><dd style={i === leads.steps.length - 1 ? { color: "var(--ok)" } : undefined}>{what}</dd></div>
                  ))}
                </dl>
              </div>
            </div>
          </Tile>

          <Tile title={booking.title} text={booking.text} span={5} background="var(--sky)">
            <div className="v">
              <div className="c cal" id="cal">
                {booking.days.map((day) => <span key={day}>{day}</span>)}
                {SLOTS.map((slot, i) => <i className={slot} key={i}>{slot === "new" ? booking.newTime : ""}</i>)}
              </div>
            </div>
          </Tile>

          <Tile title={crm.title} text={crm.text} span={5} background="var(--sand)">
            <div className="v">
              <div className="kan">
                <div><b>{crm.newColumn}</b><PipelineCard lines={crm.moving} moving /><PipelineCard lines={crm.waiting} /></div>
                <div><b>{crm.quotedColumn}</b><div style={{ height: 64 }} aria-hidden="true" /><PipelineCard lines={crm.quoted} /></div>
                <div><b>{crm.wonColumn}</b><PipelineCard lines={crm.won} /></div>
              </div>
            </div>
          </Tile>

          <Tile title={support.title} text={support.text} span={7} background="var(--plum)" colour="#fff">
            <div className="v">
              <div className="chat">
                <p className="q">{support.question}</p>
                <p className="a">{support.answer}</p>
                <p className="q">{support.complaint}</p>
                <div className="c h">
                  <i>{support.personInitial}</i>
                  <div><b>{support.passed}</b><div className="mut">{support.passedNote}</div></div>
                </div>
              </div>
            </div>
          </Tile>

          <Tile title={reviews.title} text={reviews.text} background="var(--sun)">
            <div className="v">
              <div className="c rev">
                <b>{reviews.question}</b>
                <div id="stars">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <svg style={vars({ "--n": n })} viewBox="0 0 24 24" key={n}><path d={STAR} strokeLinejoin="round" /></svg>
                  ))}
                </div>
                <span className="mut">{reviews.note}</span>
              </div>
            </div>
          </Tile>

          <Tile title={email.title} text={email.text} background="var(--mist)">
            <div className="v">
              <ul className="c inb">
                {email.mails.map((mail) => (
                  <li key={mail.subject}>
                    <div><b>{mail.subject}</b><div className="mut">{mail.status}</div></div>
                    <em style={vars({ "--g": mail.colour })}>{mail.tag}</em>
                  </li>
                ))}
              </ul>
            </div>
          </Tile>

          <Tile title={documents.title} text={documents.text} background="var(--sky)">
            <div className="v">
              <div className="inv">
                <div className="c doc" aria-hidden="true">
                  <u style={vars({ "--w": "46%", height: 12, background: "var(--ink)" })} />
                  <u style={vars({ "--w": "70%" })} />
                  <u style={vars({ "--w": "58%" })} />
                  <u className="k" style={vars({ "--w": "40%", marginTop: 12 })} />
                  <u />
                  <u />
                  <u style={vars({ "--w": "84%" })} />
                  <u />
                  <u className="k" style={vars({ "--w": "52%", margin: "auto 0 0 auto", height: 11 })} />
                </div>
                <dl>
                  {documents.fields.map(([label, value]) => <div className="c" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              </div>
            </div>
          </Tile>

          <Tile title={reporting.title} text={reporting.text} span={7} background="var(--sand)">
            <div className="v">
              <div className="c rep">
                <b>{reporting.finding}</b>
                <div className="bars" id="bars">
                  {reporting.days.map(({ day, value }, n) => (
                    <div className={value === most ? "m" : ""} style={vars({ "--n": n })} key={day}>
                      {value}<i style={vars({ "--h": (value / most) * 68 })} /><span>{day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Tile>

          <Tile title={voice.title} text={voice.text} span={5} background="var(--night)" colour="#fff">
            <div className="v">
              <div className="voi">
                <div className="wave" id="wave" aria-hidden="true">
                  {WAVE.map((height, n) => <i style={vars({ "--n": n, "--h": height })} key={n} />)}
                </div>
                <p>{voice.quote}</p>
                <div className="c"><b>{voice.booked}</b><span className="mut">{voice.time}</span></div>
              </div>
            </div>
          </Tile>

          <Tile title={custom.title} text={custom.text} span={12} background="var(--sun)" wide>
            <div className="v" style={{ marginTop: 30 }}>
              <ol className="chain">
                {custom.steps.map((step, i) => (
                  <li className={CUSTOM_ICONS[i] === "hand" ? "c me" : "c"} key={step}><Icon name={CUSTOM_ICONS[i]} /><b>{step}</b></li>
                ))}
              </ol>
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}
