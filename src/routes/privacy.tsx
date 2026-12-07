import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_NAME } from "@/lib/gpi/site";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
  head: () => ({
    meta: [
      { title: `Privacy · ${SITE_NAME}` },
      {
        name: "description",
        content: "Global Population Intelligence does not keep an account, a name, or a precise location.",
      },
    ],
  }),
});

function Privacy() {
  return (
    <main className="topic-board privacy-page">
      <p className="kicker">MeldSpaces</p>
      <h1>Privacy</h1>
      <p>
        {SITE_NAME} is a public reading of published statistics and cited reporting. It does not ask you to create an account.
      </p>
      <p>
        The server may see the country a network attaches to a request and use it to feature topics. That country code is counted by page and day. A coordinate, an address, and a precise point are not stored.
      </p>
      <p>
        Pages you open are counted by path and day. The count is not tied to a name. Choosing a country, a date, or a topic only changes the address of this page. It does not create an account. External links, including posts and reference articles, are governed by those sites.
      </p>
      <p>
        <Link to="/">Back to the timeline</Link>
      </p>
    </main>
  );
}
