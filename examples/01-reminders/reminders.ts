export type Audience = {
  readonly members: readonly string[];
  readonly readers: readonly string[];
};

// The provider assigns a unique message ID to each accepted request.
// A rejected request has no message ID.
export type Submission =
  | { accepted: true; messageId: string }
  | { accepted: false };

export type Attempt = {
  memberId: string;
  result: Submission;
};

export function unreadMembers({ members, readers }: Audience): string[] {
  const read = new Set(readers);
  return [...new Set(members)].filter(id => !read.has(id));
}

export function sendReminders(
  candidates: readonly string[],
  current: Audience,
  submit: (memberId: string) => Submission,
): Attempt[] {
  // A changed audience can narrow this batch, never expand it.
  const eligible = new Set(unreadMembers(current));
  return [...new Set(candidates)]
    .filter(id => eligible.has(id))
    .map(memberId => ({ memberId, result: submit(memberId) }));
}

export function deliverySummary(
  attempts: readonly Attempt[],
  receivedMessageIds: readonly string[],
) {
  const receipts = new Set(receivedMessageIds);
  let accepted = 0;
  let confirmed = 0;
  for (const { result } of attempts) {
    if (!result.accepted) continue;
    accepted++;
    if (receipts.has(result.messageId)) confirmed++;
  }
  return {
    requested: attempts.length,
    accepted,
    rejected: attempts.length - accepted,
    confirmed,
    unconfirmed: accepted - confirmed,
  };
}
