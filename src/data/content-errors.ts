export interface ContentIssue {
  file: string;
  path: string;
  message: string;
}

export class ContentValidationError extends Error {
  readonly issues: ContentIssue[];

  constructor(issues: ContentIssue[]) {
    const summary = issues
      .map((i) => `${i.file} → ${i.path || "(root)"}: ${i.message}`)
      .join("\n");
    super(`Contenido JSON inválido:\n${summary}`);
    this.name = "ContentValidationError";
    this.issues = issues;
  }
}

export function normalizeContentPath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

export function zodIssuesToContentIssues(
  file: string,
  error: { issues: { path: PropertyKey[]; message: string }[] },
): ContentIssue[] {
  return error.issues.map((issue) => ({
    file: normalizeContentPath(file),
    path: issue.path.map(String).join(".") || "(root)",
    message: issue.message,
  }));
}
