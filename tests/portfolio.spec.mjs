import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (/previews\.shaders\.com|data\.shaders\.com/.test(request.url())) {
      errors.push(`Unexpected shader preview request: ${request.url()}`);
    }
  });
  // Retain errors across navigation; report them even when an assertion fails.
  test.info().onPageErrors = errors;
});

test.afterEach(async () => {
  expect(test.info().onPageErrors).toEqual([]);
});

const shaderModules = (page) =>
  page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((entry) =>
        /CursorTrailShader|CursorRippleShader/.test(entry.name),
      )
      .map((entry) => entry.name),
  );

test("temporary lighting resources release when acquisition or baking fails", async () => {
  const { withDisposable } = await import("../src/utils/withDisposable.ts");

  for (const failure of ["none", "generator", "bake", "dispose"]) {
    const released = [];
    const texture = { dispose: () => released.push("texture") };
    const bake = () =>
      withDisposable(
        () => ({ dispose: () => released.push("room") }),
        () =>
          withDisposable(
            () => {
              if (failure === "generator") throw new Error("Generator failed");

              return {
                dispose: () => {
                  released.push("generator");
                  if (failure === "dispose") throw new Error("Disposal failed");
                },
              };
            },
            () => {
              if (failure === "bake") throw new Error("Bake failed");

              return texture;
            },
          ),
      );

    if (failure === "none") expect(bake()).toBe(texture);
    else expect(bake).toThrow();

    const expected = failure === "generator" ? ["room"] : ["generator", "room"];
    expect(released).toEqual(expected);
  }
});

test("resume offers a real PDF download and a readable mobile/print layout", async ({
  page,
}) => {
  await page.goto("/resume.html");
  const download = page.getByRole("link", {
    name: "Download PDF",
    exact: true,
  });
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    download.click(),
  ]);
  expect(file.suggestedFilename()).toBe("Howie_Nguyen_Resume.pdf");
  expect(await file.failure()).toBeNull();
  const response = await page.request.get("/Howie_Nguyen_Resume.pdf");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".toolbar")).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Professional Experience", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Technical Skills", exact: true }),
  ).toBeVisible();
});

test.describe("HTML content and controls", () => {
  test.use({ reducedMotion: "reduce" });

  test("all eight screenshot choices open the matching uncropped source", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Howie",
    );
    await expect(
      page.getByRole("link", { name: "Howie Nguyen, back to top" }),
    ).toBeVisible();
    for (const id of ["jymbois", "sizzle"]) {
      const project = page.locator(`#${id}`);
      const thumbnails = project.locator(".project-gallery__thumbnails button");
      const opener = project.locator(".project-gallery__image-button");
      await expect(thumbnails).toHaveCount(4);
      for (let index = 0; index < 4; index++) {
        const thumbnail = thumbnails.nth(index);
        await thumbnail.click();
        await expect(thumbnail).toHaveAttribute("aria-pressed", "true");
        await opener.click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole("heading")).toHaveText(
          await thumbnail.locator("span").innerText(),
        );
        const image = dialog.locator("img");
        await image.evaluate((element) => element.decode());
        await expect(image).toHaveAttribute(
          "src",
          await thumbnail.locator("img").getAttribute("src"),
        );
        if (id === "sizzle")
          expect(await image.evaluate((element) => element.naturalWidth)).toBe(
            1196,
          );
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
        await expect(opener).toBeFocused();
      }
    }
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(page.locator("canvas")).toHaveCount(0);
    expect(await shaderModules(page)).toEqual([]);
    expect((await page.request.get("/resume.html")).ok()).toBe(true);
  });

  test("contact opens from both actions and restores keyboard focus", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    for (const section of ["#top", "#contact"]) {
      const opener = page
        .locator(section)
        .getByRole("button", { name: "Get in touch" });
      await opener.click();
      const dialog = page.getByRole("dialog", { name: "Email Howie" });
      await expect(dialog).toBeVisible();
      await expect(
        dialog.getByRole("button", { name: "Close contact options" }),
      ).toBeFocused();
      await dialog.getByRole("button", { name: "Copy email" }).click();
      await expect(dialog.getByRole("status")).toHaveText(
        "Email address copied to clipboard.",
      );
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        "nguyen.howie2010@gmail.com",
      );
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(opener).toBeFocused();
    }
    const footer = page.locator("#contact");
    await footer
      .getByRole("button", { name: "Copy email", exact: true })
      .click();
    await expect(footer.locator(".portfolio-copy-status")).toHaveText(
      "Email address copied to clipboard.",
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "nguyen.howie2010@gmail.com",
    );
  });

  test("copy failures preserve manual email access and reset when the dialog closes", async ({
    page,
  }) => {
    for (const mode of ["denied", "unavailable"]) {
      await page.addInitScript((mode) => {
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value:
            mode === "unavailable"
              ? undefined
              : {
                  writeText: () =>
                    Promise.reject(
                      new DOMException("Denied", "NotAllowedError"),
                    ),
                },
        });
      }, mode);
      await page.goto("/");
      const footer = page.locator("#contact");
      await footer
        .getByRole("button", { name: "Copy email", exact: true })
        .click();
      await expect(footer.locator(".portfolio-copy-status")).toHaveText(
        "Please select the email address to copy it.",
      );
      await footer.getByRole("button", { name: "Get in touch" }).click();
      const dialog = page.getByRole("dialog", { name: "Email Howie" });
      await dialog.getByRole("button", { name: "Copy email" }).click();
      await expect(dialog.getByRole("status")).toHaveText(
        "Select and copy the email address above.",
      );
      await expect(
        dialog.getByRole("textbox", { name: "Email address" }),
      ).toHaveValue("nguyen.howie2010@gmail.com");
      await dialog
        .getByRole("button", { name: "Close contact options" })
        .click();
      await footer.getByRole("button", { name: "Get in touch" }).click();
      await expect(dialog.getByRole("status")).toBeEmpty();
      await page.keyboard.press("Escape");
    }
  });

  test("mobile menu closes after navigation and layouts stay inside the viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const menu = page.locator(".portfolio-menu");
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Work", exact: true })
      .click();
    await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const id of ["work", "experience", "about", "contact"]) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    }
  });
});

test("unsupported graphics preserve images and avoid shader imports", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let prototype = navigator;
    while (prototype) {
      if (Object.hasOwn(prototype, "gpu")) delete prototype.gpu;
      prototype = Object.getPrototypeOf(prototype);
    }
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply: (target, canvas, args) =>
        /webgl/i.test(args[0]) ? null : Reflect.apply(target, canvas, args),
    });
  });
  await page.goto("/");
  for (const id of ["jymbois", "sizzle"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(
      page.locator(`#${id} .project-gallery__selected-image`),
    ).toHaveCSS("opacity", "1");
  }
  for (const id of ["experience", "about", "contact"])
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(await shaderModules(page)).toEqual([]);
});

test("shared WebGPU gates respond to focus, preferences and viewport", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.bringToFront();
  const available = await page.evaluate(async () =>
    Boolean(await navigator.gpu?.requestAdapter()),
  );
  test.skip(
    !available,
    "A real WebGPU adapter is required for shader lifecycle verification.",
  );
  for (const [section, layer] of [
    ["#about", ".cursor-ripple-media"],
    ["#contact", ".cursor-trail-layer"],
  ]) {
    await page.locator(section).scrollIntoViewIfNeeded();
    const canvas = page.locator(`${layer} canvas`);
    await expect(canvas).toHaveCount(1);
    if (section === "#about")
      await expect(page.locator(".cursor-ripple-shader")).toHaveClass(
        /is-ready/,
      );
    // Headless Chromium retains virtual focus across tabs; change the actual
    // snapshot as well as notifying subscribers about the simulated blur.
    await page.evaluate(() => {
      Object.defineProperty(document, "hasFocus", {
        configurable: true,
        value: () => false,
      });
      dispatchEvent(new Event("blur"));
    });
    await expect(canvas).toHaveCount(0);
    await page.evaluate(() => {
      delete document.hasFocus;
      dispatchEvent(new Event("focus"));
    });
    await expect(canvas).toHaveCount(1);
    await page.emulateMedia({ forcedColors: "active" });
    await expect(canvas).toHaveCount(0);
    await page.emulateMedia({ forcedColors: "none" });
    await expect(canvas).toHaveCount(1);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(canvas).toHaveCount(0);
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });
    await cdp.detach();
    await expect(canvas).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(canvas).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(canvas).toHaveCount(1);
    await page.locator("#top").scrollIntoViewIfNeeded();
    await expect(canvas).toHaveCount(0);
  }
});

test("touch animates project selections without downloading pointer shader modules", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await instrumentProjectDraws(page);
    await page.goto(test.info().project.use.baseURL);
    expect(
      await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
    ).toBe(true);
    for (const id of ["jymbois", "sizzle"]) {
      const project = page.locator(`#${id}`);
      await project.locator(".project-gallery").scrollIntoViewIfNeeded();
      await expect(project.locator(".is-3d-ready")).toBeVisible();
      const thumbnails = project.locator(".project-gallery__thumbnails button");
      await thumbnails.nth(3).tap();
      await expect(thumbnails.nth(3)).toHaveAttribute("aria-pressed", "true");
      await expect
        .poll(() => page.evaluate((id) => window.__showcaseDraws[id]?.burn, id))
        .toBe(1);
      await expect
        .poll(() =>
          page.evaluate((id) => {
            const probe = window.__showcaseDraws[id];
            return probe?.burn === 0 && probe.progress === 1;
          }, id),
        )
        .toBe(true);
      const draws = await page.evaluate(
        (id) => window.__showcaseDraws[id].draws,
        id,
      );
      await page.waitForTimeout(250);
      expect(
        await page.evaluate((id) => window.__showcaseDraws[id].draws, id),
        "Touch project renderer stops drawing after the transition",
      ).toBe(draws);
      await project.locator(".project-gallery__image-button").tap();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.locator("img")).toHaveAttribute(
        "src",
        await thumbnails.nth(3).locator("img").getAttribute("src"),
      );
      await dialog.getByRole("button", { name: "Close screenshot" }).tap();
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value: "hidden",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await expect(project.locator("canvas")).toHaveCount(0);
      await expect(page.locator(".portfolio-environment")).toHaveAttribute(
        "data-scene-motion",
        "still",
      );
      await page.evaluate(() => {
        delete document.visibilityState;
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await expect(project.locator(".is-3d-ready")).toBeVisible();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(project.locator("canvas")).toHaveCount(0);
      await expect(
        project.locator(".project-gallery__selected-image"),
      ).toHaveCSS("opacity", "1");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expect(project.locator(".is-3d-ready")).toBeVisible();
    }
    for (const id of ["about", "contact"])
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(
      page.locator(
        ".project-gallery canvas, .cursor-ripple-media canvas, .cursor-trail-layer canvas",
      ),
    ).toHaveCount(0);
    await expect(
      page.locator(".cursor-ripple-media__fallback"),
    ).toHaveJSProperty("complete", true);
    expect(await shaderModules(page)).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

const instrumentProjectDraws = async (page) => {
  await page.addInitScript(() => {
    window.__showcaseDraws = {};
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = new Proxy(draw, {
      apply: (target, gl, args) => {
        const id = gl.canvas.closest(".portfolio-work__item")?.id;
        if (id) {
          const probe = (window.__showcaseDraws[id] ??= {
            draws: 0,
            burn: 0,
            progress: 1,
          });
          probe.draws++;
          const program = gl.getParameter(gl.CURRENT_PROGRAM);
          const burn = program && gl.getUniformLocation(program, "uBurn");
          if (burn) {
            probe.burn = gl.getUniform(program, burn);
            probe.progress = gl.getUniform(
              program,
              gl.getUniformLocation(program, "uProgress"),
            );
          }
        }
        return Reflect.apply(target, gl, args);
      },
    });
  });
};

test("project renderers settle after queued transitions and restore artwork after context loss", async ({
  page,
}) => {
  await instrumentProjectDraws(page);
  await page.goto("/");
  const webGL = await page.evaluate(() =>
    Boolean(document.createElement("canvas").getContext("webgl2")),
  );
  test.skip(
    !webGL,
    "A WebGL2 renderer is required for the device lifecycle check.",
  );
  for (const id of ["jymbois", "sizzle"]) {
    const project = page.locator(`#${id}`);
    await project.scrollIntoViewIfNeeded();
    await expect(project.locator(".is-3d-ready")).toBeVisible();
    const thumbnails = project.locator(".project-gallery__thumbnails button");
    await thumbnails.nth(3).click();
    await expect
      .poll(() => page.evaluate((id) => window.__showcaseDraws[id]?.burn, id))
      .toBe(1);
    for (const index of [0, 2, 1]) await thumbnails.nth(index).click();
    await expect(thumbnails.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(() =>
        page.evaluate((id) => {
          const probe = window.__showcaseDraws[id];
          return probe?.burn === 0 && probe.progress === 1;
        }, id),
      )
      .toBe(true);
    let previous = -1;
    await expect
      .poll(
        async () => {
          const draws = await page.evaluate(
            (id) => window.__showcaseDraws[id].draws,
            id,
          );
          const idle = draws === previous;
          previous = draws;
          return idle;
        },
        { intervals: [200, 300, 500] },
      )
      .toBe(true);
    const before = previous;
    await project
      .locator(".project-gallery__image-button")
      .hover({ position: { x: 60, y: 90 } });
    await expect
      .poll(() => page.evaluate((id) => window.__showcaseDraws[id].draws, id))
      .toBeGreaterThan(before);
    const lost = await project.locator("canvas").evaluate((canvas) => {
      const extension = canvas
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context");
      if (!extension) return false;
      extension.loseContext();
      return true;
    });
    expect(lost, "Chromium context-loss extension").toBe(true);
    await expect(project.locator("canvas")).toHaveCount(0);
    await expect(project.locator(".project-gallery__selected-image")).toHaveCSS(
      "opacity",
      "1",
    );
  }
  await page.locator("#experience").scrollIntoViewIfNeeded();
  await expect(page.locator(".connected-globe.is-ready")).toBeVisible();
  await expect(
    page.locator(".connected-globe__stage > div:has(canvas)"),
  ).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Pause globe rotation" }).click();
  await expect(page.locator(".connected-globe")).toHaveAttribute(
    "data-globe-motion",
    "still",
  );
  const globe = page.locator(".connected-globe canvas");
  // Let the demand frame finish before comparing the paused rendered artwork.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const bounds = await globe.boundingBox();
  // Compare the rendered interior, excluding the HTML button's hover transition.
  const captureGlobe = () =>
    page.screenshot({
      clip: {
        x: bounds.x + 20,
        y: bounds.y + 20,
        width: bounds.width - 40,
        height: bounds.height - 95,
      },
    });
  const paused = await captureGlobe();
  await page.waitForTimeout(250);
  expect(
    paused.equals(await captureGlobe()),
    "Pause freezes globe and orbital highlight",
  ).toBe(true);
  await page.getByRole("button", { name: "Resume globe rotation" }).click();
  await expect
    .poll(async () => !paused.equals(await captureGlobe()))
    .toBe(true);
  await page
    .locator(".connected-globe canvas")
    .evaluate((canvas) =>
      canvas
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context")
        .loseContext(),
    );
  await expect(page.locator(".connected-globe canvas")).toHaveCount(0);
  await expect(page.locator(".connected-globe__poster")).toHaveCSS(
    "opacity",
    "1",
  );
});
