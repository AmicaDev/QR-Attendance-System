import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";
import { mockApi, ok, USERS } from "../../test/mockApi";
import { renderWithProviders } from "../../test/render";
import { adminDashboard } from "../../test/fixtures";

const page = (count = 1) => ({ count, page: 1, page_size: 25, next: null, previous: null });

const baseAdmin = (extra = {}) => ({
  "POST /auth/refresh/": ok({ access: "tok" }),
  "GET /auth/profile/": ok(USERS.admin),
  "GET /notifications/unread-count/": ok({ unread: 0 }),
  "GET /analytics/admin/": ok(adminDashboard),
  "GET /departments/": ok([{ id: "d1", code: "CIT", name: "Computing and IT", is_active: true }], page()),
  "GET /courses/": ok([{ id: "c1", code: "BIT1101", title: "Information Technology", is_active: true }], page()),
  "GET /semesters/": ok([{ id: "sem1", number: 1, academic_year_label: "2026/2027", is_active: true }], page()),
  "GET /academic-years/": ok([{ id: "ay1", label: "2026/2027", is_active: true }], page()),
  "GET /programmes/": ok([{ id: "p1", code: "BSCS", name: "Computer Science", is_active: true }], page()),
  "GET /students/": ok([{ id: "s1", full_name: "Stella Student", registration_number: "2026/U/001", is_active: true }], page()),
  "GET /lecturers/": ok([{ id: "l1", staff_id: "STF-001", full_name: "Leo Lecturer", is_active: true }], page()),
  ...extra,
});

const show = (route) => renderWithProviders(<App />, { route });

describe("super administrator area", () => {
  it("renders the admin dashboard with metrics, open sessions, and recent activity", async () => {
    mockApi(baseAdmin());
    show("/admin");

    expect(await screen.findByRole("heading", { name: "Institution Overview" }, { timeout: 20000 })).toBeInTheDocument();
    expect(await screen.findByText("150", { selector: ".stat-value" })).toBeInTheDocument();
    expect(await screen.findByText("90.0%", { selector: ".stat-value" })).toBeInTheDocument();
    expect(await screen.findByText(/2 correction request\(s\)/)).toBeInTheDocument();
    expect(await screen.findByText("ATTENDANCE_CHECK_IN")).toBeInTheDocument();
  });

  it("renders institutional analytics with breakdown table and filters", async () => {
    mockApi(baseAdmin());
    show("/admin/analytics");

    expect(await screen.findByRole("heading", { name: "Institutional Analytics" })).toBeInTheDocument();
    expect(await screen.findByText("90.0%", { selector: ".stat-value" })).toBeInTheDocument();
    expect(await screen.findByText("Computing and IT")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Department" })).toBeInTheDocument();
  });

  it("manages user accounts, filters by role, and opens create user modal", async () => {
    mockApi(
      baseAdmin({
        "GET /users/": ok(
          [
            {
              id: "u10",
              email: "testuser@example.test",
              full_name: "Test User",
              phone: "+256700000000",
              is_active: true,
              is_locked: false,
              must_change_password: false,
              roles: [{ role: "LECTURER", department: "d1", department_code: "CIT" }],
              created_at: "2026-11-10T08:00:00Z",
            },
          ],
          page()
        ),
      })
    );
    show("/admin/users");

    expect(await screen.findByRole("heading", { name: "User Accounts" })).toBeInTheDocument();
    expect(await screen.findByText("Test User")).toBeInTheDocument();
    expect(screen.getByText("testuser@example.test")).toBeInTheDocument();

    const addBtn = screen.getByRole("button", { name: "Add user" });
    await userEvent.click(addBtn);

    const dialog = await screen.findByRole("dialog", { name: "Create institutional account" });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Full name/)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Email address/)).toBeInTheDocument();
  });

  it("lists class sessions and opens the scheduling modal", async () => {
    mockApi(
      baseAdmin({
        "GET /attendance/sessions/": ok(
          [
            {
              id: "sess1",
              title: "Lecture 1",
              course_code: "BIT1101",
              course_title: "Information Technology",
              lecturer_name: "Leo Lecturer",
              scheduled_start: "2026-11-20T09:00:00Z",
              scheduled_end: "2026-11-20T11:00:00Z",
              status: "OPEN",
            },
          ],
          page()
        ),
      })
    );
    show("/admin/sessions");

    expect(await screen.findByRole("heading", { name: "Class Sessions" })).toBeInTheDocument();
    expect(await screen.findByText("Lecture 1")).toBeInTheDocument();
    expect(screen.getByText("OPEN")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Schedule session" }));
    expect(await screen.findByRole("dialog", { name: "Schedule class session" })).toBeInTheDocument();
  });

  it("manages attendance rules and opens the rule editor", async () => {
    mockApi(
      baseAdmin({
        "GET /attendance/rules/": ok([
          {
            id: "r1",
            department: null,
            course: null,
            late_after_minutes: 15,
            token_ttl_seconds: 30,
            token_grace_seconds: 10,
            refresh_interval_seconds: 15,
            low_attendance_threshold: 75,
            correction_window_days: 14,
            updated_at: "2026-11-10T08:00:00Z",
          },
        ]),
      })
    );
    show("/admin/settings");

    expect(await screen.findByRole("heading", { name: "System Attendance Rules" })).toBeInTheDocument();
    expect(await screen.findByText("Institutional default")).toBeInTheDocument();
    expect(screen.getByText(/30s TTL/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Edit rule" }));
    expect(await screen.findByRole("dialog", { name: "Edit attendance rule" })).toBeInTheDocument();
  });

  it("publishes announcements to students and staff", async () => {
    mockApi(
      baseAdmin({
        "GET /announcements/": ok(
          [
            {
              id: "a1",
              title: "Exam Timetable Notice",
              body: "The final exam timetable is posted.",
              audience_role: "",
              author_name: "Sam Superadmin",
              published_at: "2026-11-12T12:00:00Z",
              recipient_count: 150,
            },
          ],
          page()
        ),
      })
    );
    show("/admin/announcements");

    expect(await screen.findByRole("heading", { name: "Announcements" })).toBeInTheDocument();
    expect(await screen.findByText("Exam Timetable Notice")).toBeInTheDocument();
    expect(screen.getByText("150")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "New announcement" }));
    expect(await screen.findByRole("dialog", { name: "Publish campus announcement" })).toBeInTheDocument();
  });
});
