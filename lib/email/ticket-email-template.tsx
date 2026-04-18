interface TicketSummary {
  code: string
  ticketTypeName: string
}

interface TicketEmailProps {
  customerName: string
  eventTitle: string
  tickets: TicketSummary[]
  verifyUrl: string
}

export function renderTicketEmailHtml({
  customerName,
  eventTitle,
  tickets,
  verifyUrl,
}: TicketEmailProps): string {
  const ticketRows = tickets
    .map(
      (t) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;font-size:13px;color:#374151;">${t.ticketTypeName}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:15px;font-weight:700;color:#0B0B0F;letter-spacing:0.12em;">${t.code}</td>
        </tr>`
    )
    .join("")

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Vos tickets pour ${eventTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAFAF8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#FAFAF8;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#FFFFFF;border-radius:12px;border:1px solid #E5E7EB;overflow:hidden;">

          <tr>
            <td style="height:6px;background-color:#F97316;line-height:6px;font-size:0;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding:28px 40px 0;">
              <p style="margin:0;font-size:20px;font-weight:800;color:#0B0B0F;letter-spacing:-0.5px;">Eventflow</p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 40px 0;">
              <h1 style="margin:0;font-size:22px;font-weight:800;color:#0B0B0F;line-height:1.3;">Vos tickets pour ${eventTitle}</h1>
            </td>
          </tr>

          <tr>
            <td style="padding:16px 40px 0;">
              <p style="margin:0 0 10px;font-size:15px;color:#374151;">Bonjour ${customerName},</p>
              <p style="margin:0;font-size:15px;color:#374151;">Merci pour votre achat&nbsp;! Voici vos tickets pour l&apos;&eacute;v&eacute;nement <strong style="color:#0B0B0F;">${eventTitle}</strong>.</p>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;">
                <thead>
                  <tr style="background-color:#F9FAFB;">
                    <th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:600;color:#6B7280;text-transform:uppercase;letter-spacing:0.06em;">Type</th>
                    <th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:600;color:#6B7280;text-transform:uppercase;letter-spacing:0.06em;">Code</th>
                  </tr>
                </thead>
                <tbody>${ticketRows}</tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:16px 40px 0;">
              <p style="margin:0;font-size:14px;color:#6B7280;">Vos tickets sont &eacute;galement joints en pi&egrave;ce jointe PDF.</p>
            </td>
          </tr>

          <tr>
            <td style="padding:12px 40px 0;">
              <p style="margin:0;font-size:14px;color:#6B7280;">Vous pouvez v&eacute;rifier vos tickets &agrave; tout moment sur&nbsp;: <a href="${verifyUrl}" style="color:#F97316;text-decoration:none;font-weight:600;">${verifyUrl}</a></p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 40px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="border-top:1px solid #F3F4F6;padding-top:20px;">
                    <p style="margin:0;font-size:13px;color:#9CA3AF;">L&apos;&eacute;quipe Eventflow</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
