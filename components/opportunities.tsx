"use client";
import { useState } from "react";
import { Bookmark, MessagesSquare } from "lucide-react";
import {
  activeInquiry,
  byId,
  canManage,
  canSave,
  commercialInbox,
  member,
  projectBy,
  timestamp,
  type Patent,
  type Bookmark as SavedItem,
  type Inquiry,
} from "@/lib/data";
import { inquire, reply, toggleSave } from "@/lib/actions";
import { useDemo } from "./demo-state";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import {
  Box,
  Confirm,
  Empty,
  Fact,
  Field,
  Go,
  Heading,
  More,
  Person,
  Ref,
  Row,
  Status,
  Unavailable,
  Work,
} from "./common";
export function SaveItem({ kind, target }: Omit<SavedItem, "account">) {
  const { d, save } = useDemo();
  if (!canSave(d, kind, target)) return null;
  const saved = d.saved.some(
    (b) => b.account === d.session && b.kind === kind && b.target === target,
  );
  return (
    <Button
      variant="outline"
      type="button"
      aria-pressed={saved}
      onClick={() =>
        save(
          toggleSave(kind, target),
          saved ? "Removed from saved items" : "Saved to your profile menu",
        )
      }
    >
      <Bookmark fill={saved ? "currentColor" : "none"} />
      {saved ? "Saved" : "Save"}
    </Button>
  );
}
export function Saved() {
  const { d } = useDemo();
  const items = d.saved.filter(
    (b) => b.account === d.session && canSave(d, b.kind, b.target),
  );
  return (
    <>
      <Heading
        title="Saved opportunities"
        sub="Only you can see this list. Select Saved to remove an item."
      />
      <Box title={items.length + " saved"}>
        {items.map((b) => (
          <div className="flex items-center gap-2 rule" key={b.kind + b.target}>
            <div className="flex-1 min-w-0">
              {b.kind === "projects" ? (
                <Work p={projectBy(d, b.target)} />
              ) : b.kind === "departments" ? (
                <Person x={member(d, b.target)} />
              ) : (
                <Row
                  title={byId(d.patents, b.target).title}
                  sub="Research listing"
                  href={"/patents/" + b.target}
                />
              )}
            </div>
            <SaveItem {...b} />
          </div>
        ))}
        {!items.length && (
          <Empty>
            Use Save on{" "}
            {d.accounts.find((a) => a.id === d.session)?.role === "industry"
              ? "a department or research listing"
              : "a project"}{" "}
            to return here later.
          </Empty>
        )}
      </Box>
    </>
  );
}
export function InquiryRow({ i }: { i: Inquiry }) {
  const { d } = useDemo();
  return (
    <Row
      title={byId(d.patents, i.patent).title}
      sub={
        member(d, i.company).name +
        " · " +
        member(d, i.department).name +
        " · " +
        timestamp(i.updated || i.date)
      }
      status={i.status}
      href={"/commercial/" + i.id}
    />
  );
}
export function ResearchAction({ p }: { p: Patent }) {
  const { d, me, save, account } = useDemo(),
    [show, S] = useState(false),
    [msg, M] = useState("");
  const rows = commercialInbox(d).filter((i) => i.patent === p.id);
  return (
    <div className="stack mt-5">
      <p className="fine">
        {p.status === "Research prototype"
          ? "Propose a pilot using industrial samples."
          : p.status === "Patent pending"
            ? "Explore feasibility tests with the inventors while the application is pending."
            : "Discuss adapting the technology to your production process."}{" "}
        No licensing or transfer of rights takes place here.
      </p>
      {!account && (
        <Go href={"/login?return=/patents/" + p.id}>
          Sign in to discuss research
        </Go>
      )}
      {me?.kind === "industries" && !rows.some(activeInquiry) && (
        <Button onClick={() => S(true)}>
          <MessagesSquare />
          Express commercial interest
        </Button>
      )}
      {show && (
        <Modal title="Express commercial interest" close={() => S(false)}>
          <form
            className="stack mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                save(
                  inquire(p.id, msg),
                  "Commercial interest sent",
                  "/commercial",
                )
              )
                S(false);
            }}
          >
            <strong>{p.title}</strong>
            <p className="fine">
              {me?.fields.representative} · {me?.name} →{" "}
              {member(d, p.owner).name}
            </p>
            <Field
              type="area"
              required
              label="Intended application"
              placeholder="What would you like to test or develop with this team?"
              v={msg}
              set={M}
            />
            <Button disabled={!msg.trim()}>Send inquiry</Button>
          </form>
        </Modal>
      )}
      {rows.map((i) => (
        <InquiryRow key={i.id} i={i} />
      ))}
    </div>
  );
}
export function Commercial({ id }: { id: string }) {
  const { d, save } = useDemo(),
    [response, set] = useState("");
  const rows = commercialInbox(d);
  if (!id)
    return (
      <>
        <Heading
          title="Commercial interest"
          sub="Industry inquiries about university research and patents."
        >
          <Go href="/patents" outline>
            Explore research
          </Go>
        </Heading>
        <Box title="Research inquiries">
          {rows.map((i) => (
            <InquiryRow key={i.id} i={i} />
          ))}
          {!rows.length && (
            <Empty>New inquiries and responses will appear here.</Empty>
          )}
        </Box>
      </>
    );
  const i = rows.find((x) => x.id === id);
  if (!i) return <Unavailable />;
  const p = byId(d.patents, i.patent);
  const pending = i.status === "Pending" || i.status === "Under Discussion";
  return (
    <>
      <Heading
        title={p.title}
        kicker="Commercial interest"
        sub={<More href="/commercial">All inquiries</More>}
      >
        <Status s={i.status} />
      </Heading>
      <div className="columns">
        <div>
          <Box title="Industrial application">
            <Fact name="Requested by">
              <Ref id={i.company} /> · {i.representative}
            </Fact>
            <p className="prose-text">{i.message}</p>
            <p className="fine">{timestamp(i.date)}</p>
            {pending && canManage(d, i.company) && (
              <div className="mt-5">
                <Confirm
                  label="Withdraw inquiry"
                  outline
                  run={() =>
                    save(reply(i.id, "Withdrawn"), "Inquiry withdrawn")
                  }
                >
                  Withdraw this expression of interest?
                </Confirm>
              </div>
            )}
          </Box>
          {i.reviewer && (
            <Box title="Department response">
              <Ref id={i.reviewer} />
              <p className="prose-text">{i.response}</p>
            </Box>
          )}
          {i.updated && (
            <p className="fine">Last updated {timestamp(i.updated)}</p>
          )}
          {pending && canManage(d, p.owner) && (
            <Box title="Respond to the company">
              <div className="stack mt-4">
                <Field
                  label="Response"
                  type="area"
                  required
                  v={response}
                  set={set}
                  placeholder="Suggest a next step or explain your decision."
                />
                <div className="tools">
                  {(
                    [
                      "Under Discussion",
                      "Accepted for Further Discussion",
                      "Declined",
                    ] as const
                  ).map((s, j) =>
                    i.status === s ? null : (
                      <Confirm
                        key={s}
                        label={
                          [
                            "Acknowledge",
                            "Accept for discussion",
                            "Decline inquiry",
                          ][j]
                        }
                        outline={j !== 1}
                        disabled={!response.trim()}
                        run={() => {
                          const ok = save(
                            reply(id, s, response),
                            "Response sent",
                          );
                          if (ok) set("");
                          return ok;
                        }}
                      >
                        Send this response and mark the inquiry “{s}”?
                      </Confirm>
                    ),
                  )}
                </div>
              </div>
            </Box>
          )}
        </div>
        <Box title="Research listing">
          <Fact name="Department">
            <Ref id={p.owner} />
          </Fact>
          <Fact name="Research team">{p.team}</Fact>
          <Fact name="Technology">{p.description}</Fact>
          <More href={"/patents/" + p.id}>View listing</More>
        </Box>
      </div>
    </>
  );
}
