import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { contacts, location, lat, lng } = await request.json();

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhone = process.env.TWILIO_FROM_PHONE;

    const isTwilioConfigured = accountSid && authToken && fromPhone;
    const messageBody = `TRACE EMERGENCY SOS ALERT! I am in danger. Current coordinates: ${location}. Please contact authorities or assist immediately.`;

    if (isTwilioConfigured) {
      console.log('TRACE: Twilio credentials active, sending SMS...');
      const results = [];

      for (const contact of contacts) {
        if (!contact.phone) continue;

        // Call Twilio REST API directly to avoid requiring local C++ compile issues of the Twilio SDK
        const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
        const authHeader = 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64');

        const formData = new URLSearchParams();
        formData.append('To', contact.phone);
        formData.append('From', fromPhone!);
        formData.append('Body', messageBody);

        const res = await fetch(twilioUrl, {
          method: 'POST',
          headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData.toString(),
        });

        const data = await res.json();
        results.push({ phone: contact.phone, success: res.ok, sid: data.sid || null });
      }

      return NextResponse.json({
        message: 'Alerts processed through Twilio.',
        mode: 'production',
        details: results,
      });
    } else {
      // Mock flow
      return NextResponse.json({
        message: 'SOS dispatches simulated successfully. Twilio integration bypassed (credentials not configured).',
        mode: 'simulation',
        body: messageBody,
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error: any) {
    console.error('SOS API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
