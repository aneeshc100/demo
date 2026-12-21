import { expect, test } from "@playwright/test";

test("quick-add shows the new Task in the Task List with Medium Priority", async ({ page }) => {
  await page.goto("/");

  const box = page.getByLabel("New Task title");
  await box.fill("Water the plants");
  await box.press("Enter");

  const taskList = page.getByRole("region", { name: "Task List" });
  const task = taskList.getByRole("listitem").filter({ hasText: "Water the plants" });
  await expect(task).toBeVisible();
  await expect(task).toContainText("Medium");

  await expect(box).toHaveValue("");
  await expect(box).toBeFocused();

  await page.reload();
  await expect(taskList.getByRole("listitem").filter({ hasText: "Water the plants" })).toBeVisible();
});

test("quick-add rejects a blank title with a field error and keeps the text", async ({ page }) => {
  await page.goto("/");

  const box = page.getByLabel("New Task title");
  await box.fill("   ");
  await box.press("Enter");

  await expect(box).toHaveAccessibleDescription("Enter a title.");
  await expect(box).toHaveValue("   ");
});
