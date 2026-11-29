import { render } from "@testing-library/react";

import App from "./App";

test("renders the recruiter portfolio", () => {
  const { getByRole } = render(<App />);

  expect(
    getByRole("link", { name: "Howie Nguyen, back to top" }),
  ).toBeInTheDocument();
});
