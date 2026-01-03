import { NextRequest, NextResponse } from 'next/server'

interface ChatRequest {
  message: string
  agent_id?: string
  conversation_id?: string
}

interface AgentResponse {
  success: boolean
  response?: {
    status: 'success' | 'error'
    result?: {
      response: string
      sources?: string[]
      confidence?: number
      suggested_next_steps?: string[]
    }
    metadata?: {
      agent_name: string
      timestamp: string
    }
  }
  error?: string
}

export async function POST(request: NextRequest): Promise<NextResponse<AgentResponse>> {
  try {
    const body = await request.json() as ChatRequest

    if (!body.message) {
      return NextResponse.json(
        {
          success: false,
          error: 'Message is required',
        },
        { status: 400 }
      )
    }

    if (!body.agent_id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Agent ID is required',
        },
        { status: 400 }
      )
    }

    // Call the /api/agent endpoint with the message and agent_id
    const agentResponse = await fetch('http://localhost:3000/api/agent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: body.message,
        agent_id: body.agent_id,
        conversation_id: body.conversation_id,
      }),
    })

    if (!agentResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to get response from agent',
        },
        { status: agentResponse.status }
      )
    }

    const data = await agentResponse.json()

    // Parse the response - handle both JSON and text responses
    if (data.success) {
      // Try to extract structured response
      if (data.response && typeof data.response === 'object') {
        return NextResponse.json({
          success: true,
          response: data.response,
        })
      }

      // Fallback to raw_response if available
      if (data.raw_response) {
        // Try to parse as JSON
        try {
          const parsed = JSON.parse(data.raw_response)
          return NextResponse.json({
            success: true,
            response: parsed,
          })
        } catch {
          // If not JSON, return as plain text response
          return NextResponse.json({
            success: true,
            response: {
              status: 'success',
              result: {
                response: data.raw_response,
              },
            },
          })
        }
      }
    }

    // Handle error from agent
    return NextResponse.json(
      {
        success: false,
        error: data.error || 'Failed to process message',
      },
      { status: 500 }
    )
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    )
  }
}
