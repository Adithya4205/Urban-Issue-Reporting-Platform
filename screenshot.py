"""Exercise the local demo in GitHub Actions using disposable records."""
from os import environ
from playwright.sync_api import sync_playwright, expect
if environ.get("MONGO_URI")!="mongodb://127.0.0.1:27017/urban_ci":
    raise SystemExit("Use the isolated workflow test database")
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":1040})
    for i,(category,desc) in enumerate([
        ("Traffic","Signal timing near the junction"),
        ("Waste","Collection needed near the park"),
        ("Streetlight","Lamp out on the riverside path"),
        ("Pothole","Damaged road by the bus stop")
    ]):
        created=page.request.post("http://127.0.0.1:4000/api/reports",multipart={
            "title":category,"category":category,"description":desc,
            "reporterName":"Demo","reporterEmail":"resident@example.org",
            "lat":str(16.51+0.002*i),"lng":str(80.64+0.001*i)})
        assert created.status==201,created.status
    page.goto("http://localhost:5173/admin")
    page.get_by_placeholder("Admin Email").fill(environ["ADMIN_EMAIL"])
    page.get_by_placeholder("Password").fill(environ["ADMIN_PASSWORD"])
    page.get_by_role("button",name="Login").click()
    cards=page.locator(".admin-card")
    expect(cards).to_have_count(4)
    for index,value in [(1,"in_progress"),(3,"resolved")]:
        with page.expect_response(lambda r:r.url.endswith("/status")) as r:
            cards.nth(index).locator("select").select_option(value)
        assert r.value.ok
    page.reload()
    expect(cards).to_have_count(4)
    expect(cards.nth(1).locator("select")).to_have_value("in_progress")
    expect(cards.nth(3).locator("select")).to_have_value("resolved")
    page.locator('img[alt^="Current report"]').evaluate("(el)=>el.decode()")
    page.screenshot(path="screens/urban.png",animations="disabled")
    browser.close()
