
import { google } from 'googleapis'

const auth = new google.auth.GoogleAuth({
  keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_FILE,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
})

const sheets = google.sheets({
  version: 'v4',
  auth,
})

export async function appendEnquiryToSheet(enquiry) {
  try {
    const spreadsheetId = process.env.GOOGLE_SHEET_ID

    if (!spreadsheetId) {
      throw new Error('GOOGLE_SHEET_ID is missing from .env')
    }

    const values = [[
      enquiry.name,
      enquiry.email,
      enquiry.budget || '',
      enquiry.message,
      new Date().toISOString(),
    ]]

    const response = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Sheet1!A:E',
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values,
      },
    })

    console.log('Google Sheet updated:', response.data.updates.updatedRange)

    return true
  } catch (error) {
    console.error('Google Sheets error:', error.message)
    throw error
  }
}
