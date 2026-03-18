import type { EmployeePreviewData } from "../types/emailTemplate";
import crownUrl from "../assets/crown.jpg";

export const generatePreviewHtml = (
  bodyHtml: string,
  data: EmployeePreviewData,
  templateType: string,
  bgUrl: string = "",   // ← URL from DB endpoint
): string => {
  const replaced = bodyHtml
    .replace(/\[name\]/g, data.name)
    .replace(/\[years\]/g, data.years.toString())
    .replace(/\[department\]/g, data.department)
    .replace(/\[companyName\]/g, data.companyName);

  if (templateType.toLowerCase() === "greeting") {
    return `<!DOCTYPE html>
<html style="margin:0;padding:0;">
<head>
  <meta charset="UTF-8"/>
  <style>
    html, body { margin: 0; padding: 0; }
    * { box-sizing: border-box; }
  </style>
</head>
<body style="
  margin: 0;
  padding: 0;
  ${bgUrl ? `background-image: url('${bgUrl}');` : "background-color: #f5e6c8;"}
  background-size: cover;
  background-position: center center;
  background-repeat: no-repeat;
">
  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="width:100%;background:transparent;">
    <tr>
      <td align="center" valign="top" style="padding:0;background:transparent;">
        <table width="600" cellpadding="0" cellspacing="0" border="0"
          align="center"
          style="max-width:600px;width:100%;background:transparent;">

          <!-- Crown -->
          <tr>
            <td align="center" style="padding:40px 40px 8px 40px;background:transparent;">
              <img src="${crownUrl}" alt="crown" width="80" height="80"
                style="display:block;border:0;outline:none;"/>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="
              padding: 16px 56px 36px 56px;
              font-family: Georgia, 'Times New Roman', serif;
              font-size: 15px;
              line-height: 1.9;
              color: #3b2200;
              text-align: center;
              background: transparent;
            ">
              ${replaced}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="
              padding: 14px 40px 24px 40px;
              text-align: center;
              font-size: 11px;
              color: #7b5c2e;
              font-family: Georgia, serif;
              border-top: 1px solid #c8a96e;
              background: transparent;
            ">
              This email was sent by ${data.companyName} HR Department
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    html, body { margin: 0; padding: 0; background: #f5f5f5; }
  </style>
</head>
<body>
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f5;">
    <tr>
      <td align="center" style="padding:32px 0;">
        <table width="600" cellpadding="0" cellspacing="0" border="0"
          style="background:#ffffff;border:1px solid #e0e0e0;border-radius:8px;">
          <tr>
            <td style="background:#0065a1;padding:24px 40px;border-radius:8px 8px 0 0;">
              <div style="color:#fff;font-family:Georgia,serif;font-size:20px;font-weight:700;">
                ${data.companyName}
              </div>
            </td>
          </tr>
          <tr>
            <td style="
              padding:40px;font-family:Georgia,serif;font-size:15px;
              line-height:1.8;color:#222;text-align:justify;
            ">
              ${replaced}
            </td>
          </tr>
          <tr>
            <td style="
              padding:16px 40px;background:#f8f8fa;border-top:1px solid #e8e8ee;
              text-align:center;font-size:11px;color:#aaa;border-radius:0 0 8px 8px;
            ">
              This email was sent by ${data.companyName} HR Department · Unsubscribe
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};