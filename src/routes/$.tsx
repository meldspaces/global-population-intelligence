import { createFileRoute, redirect } from "@tanstack/react-router";
import { legacyPathToSearch } from "@/lib/gpi/url-state";

/** Old topic, country, and report paths become the one-page address. */
export const Route = createFileRoute("/$")({
  beforeLoad: ({ location }) => {
    const search = legacyPathToSearch(location.pathname);
    if (!search) return;
    throw redirect({ to: "/", search, replace: true });
  },
  component: UnknownPath,
});

function UnknownPath() {
  return (
    <section className="topic-board">
      <p className="kicker">The day's news</p>
      <h1>That address is not on the timeline.</h1>
      <p>
        <a href="/">Open the current day</a>
      </p>
    </section>
  );
}
