import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesOrderId = params.id;
    
    if (!salesOrderId) {
      return NextResponse.json(
        { error: 'Sales order ID is required' },
        { status: 400 }
      );
    }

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

    const url = `https://www.zohoapis.in/books/v3/salesorders/${salesOrderId}?organization_id=${organizationId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Zoho API error:', errorText);
      return NextResponse.json(
        { error: `Failed to fetch sales order: ${response.statusText}` },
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

    if (!data.salesorder) {
      return NextResponse.json(
        { error: 'Sales order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(data.salesorder);

  } catch (error) {
    console.error('Sales order fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales order' },
      { status: 500 }
    );
  }
}
