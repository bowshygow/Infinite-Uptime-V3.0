import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const invoiceData = await request.json();
    
    // Get access token from the request headers
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Access token is required' },
        { status: 401 }
      );
    }

    const accessToken = authHeader.replace('Bearer ', '');
    const organizationId = process.env.ZOHO_ORG_ID;
    
    if (!organizationId) {
      return NextResponse.json(
        { error: 'Organization ID not configured' },
        { status: 500 }
      );
    }

    const url = `https://www.zohoapis.in/books/v3/invoices?organization_id=${organizationId}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(invoiceData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Zoho invoice creation error:', errorText);
      return NextResponse.json(
        { error: `Failed to create invoice: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    if (data.code !== 0) {
      return NextResponse.json(
        { error: `Zoho API Error: ${data.message}` },
        { status: 400 }
      );
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error('Invoice creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    );
  }
}
