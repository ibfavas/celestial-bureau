"""Run after npm run build with Python Playwright and system Chromium."""

from pathlib import Path
import os
import json
import subprocess

from playwright.sync_api import expect, sync_playwright

base = "http://127.0.0.1:4194"
output = Path(os.getenv("BUREAU_CAPTURE_DIR","artifacts/reader"))
output.mkdir(parents=True, exist_ok=True)
archive = json.loads(Path("src/content/archive.json").read_text())
server = subprocess.Popen(
    ["node_modules/.bin/vite", "preview", "--host", "127.0.0.1", "--port", "4194", "--strictPort"],
    stdout=subprocess.DEVNULL,
)


def capture(page, name):
    page.evaluate("document.fonts.ready")
    page.screenshot(path=output / f"{name}.jpg", quality=92)


try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path="/usr/bin/chromium")
        page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        devtools = page.context.new_cdp_session(page)
        devtools.send("Network.enable")
        errors = []
        network = []
        devtools.on("Network.responseReceived", lambda event: network.append(event["response"]["url"]))
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        page.on("response", lambda response: errors.append(f"{response.status} {response.url}") if response.status >= 400 else None)
        page.goto(base + "/read")
        expect(page.locator("h1")).to_have_text("Mohammad Favas S")
        assert page.locator("canvas").count() == 0
        assert page.locator('link[rel="canonical"]').get_attribute("href").endswith("/read")

        for width, height in [(360, 800), (390, 844), (768, 1024), (1050, 760), (1366, 768),
                              (1440, 900), (1920, 1080), (2560, 1440), (3440, 1440)]:
            page.set_viewport_size({"width": width, "height": height})
            metrics = page.evaluate("""() => ({
                width: document.documentElement.scrollWidth,
                grid: Math.round(document.querySelector('.overview').offsetWidth),
                cta: document.querySelector('.quick-actions a').getBoundingClientRect().bottom
            })""")
            assert metrics["width"] == width and metrics["cta"] < height, (width, metrics)
            if width == 1440:
                assert metrics["grid"] >= 1200
                capture(page, "overview")
            if width == 390:
                capture(page, "mobile")

        page.set_viewport_size({"width": 390, "height": 844})
        menu = page.get_by_role("button", name="Portfolio menu")
        nav = page.get_by_role("navigation", name="Portfolio")
        menu.focus()
        page.keyboard.press("Enter")
        expect(nav.get_by_role("link", name="Overview")).to_be_focused()
        page.keyboard.press("Escape")
        expect(menu).to_be_focused()
        expect(nav).not_to_be_visible()
        menu.click()
        nav.get_by_role("link", name="Research", exact=True).click()
        assert page.url.endswith("#research")
        menu.click()
        expect(nav.get_by_role("link", name="Research", exact=True)).to_have_attribute("aria-current", "location")
        page.keyboard.press("Escape")

        page.set_viewport_size({"width": 1440, "height": 900})
        page.get_by_role("button", name="Compare package checks").click()
        expect(page.get_by_role("dialog")).to_contain_text("Package ownership")
        page.get_by_role("button", name="Patched", exact=True).click()
        page.get_by_role("button", name="Next step").click()
        page.get_by_role("button", name="Next step").click()
        expect(page.get_by_role("dialog")).to_contain_text("rejected")
        page.keyboard.press("Escape")
        expect(page.get_by_role("button", name="Compare package checks")).to_be_focused()

        page.get_by_role("button", name="Compare XML processing").click()
        slider = page.get_by_role("slider", name="Incoming blocks")
        slider.fill("8")
        expect(page.locator(".scan-line").first).to_contain_text("36")
        expect(page.locator(".scan-line").last).to_contain_text("8")
        page.get_by_role("button", name="Close comparison").click()
        capture(page, "research")

        nav.get_by_role("link", name="Projects", exact=True).click()
        expect(nav.get_by_role("link", name="Projects", exact=True)).to_have_attribute("aria-current", "location")
        capture(page, "projects")
        figure = page.get_by_role("button", name="Enlarge Feed ingestion, enrichment and Wazuh export")
        figure.click()
        expect(page.get_by_role("dialog").get_by_role("link", name="Open original")).to_be_visible()
        page.keyboard.press("Escape")
        expect(figure).to_be_focused()
        nav.get_by_role("link", name="Credentials").click()
        credential = page.get_by_role("button", name="View credential for Certified SOC Analyst (CSA)", exact=True)
        credential.click()
        expect(page.get_by_role("dialog").get_by_role("img")).to_be_visible()
        page.keyboard.press("Escape")
        expect(credential).to_be_focused()
        page.go_back()
        expect(nav.get_by_role("link", name="Projects", exact=True)).to_have_attribute("aria-current", "location")
        page.go_forward()
        assert page.url.endswith("#credentials")

        page.goto(base + "/read#wall")
        expect(page.locator("#wall h3")).to_be_in_viewport()
        with page.expect_download() as download:
            page.locator("#home").get_by_role("link", name="Download résumé").click()
        assert download.value.suggested_filename == Path(archive["siteMeta"]["resumePath"]).name

        page.goto(base + "/projects")
        page.get_by_role("searchbox").fill("Peelr")
        expect(page.locator(".project-row")).to_have_count(1)
        page.goto(base + "/lab")
        expect(page.get_by_role("heading", name="Experience & education")).to_be_visible()
        page.goto(base + "/writeups")
        page.get_by_role("searchbox").fill("NLTK")
        expect(page.locator(".publication")).to_have_count(2)

        for entry in archive["writeups"]:
            page.goto(base + "/writeups/" + entry["slug"] + "#part-2")
            expect(page.locator(".body h2").first).to_be_attached()
            expect(page.locator("#part-2")).to_be_in_viewport()
            assert len(page.locator(".body").inner_text()) > 1100
            assert page.locator("main h1").count() == 1
        page.goto(base + "/writeups/threat-intel-pipeline")
        page.locator(".contents").get_by_role("link", name="Architecture Overview", exact=True).click()
        expect(page.locator(".contents").get_by_role("link", name="Architecture Overview", exact=True)).to_have_attribute("aria-current", "location")
        capture(page, "article")
        page.locator(".body").get_by_role("button", name="Enlarge Pipeline architecture").click()
        expect(page.get_by_role("dialog")).to_be_visible()
        page.keyboard.press("Escape")

        assert not errors, errors
        assert not any("/world/" in url or "/assets/world-" in url for url in network), network
        print("Read Mode passed viewport, assets, keyboard, navigation, diagrams, credentials, résumé and seven article checks.")
        page.close()
        browser.close()
finally:
    server.terminate()
