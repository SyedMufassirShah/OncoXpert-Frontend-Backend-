import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image") as File;

    if (!image) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    // Create a new FormData instance for the external API
    const externalFormData = new FormData();
    externalFormData.append("image", image);

    // Make request to the breast cancer detection model
    const response = await fetch(
      "http://localhost:8000/onco-detection/breast-model",
      {
        method: "POST",
        body: externalFormData,
        headers: {
          Cookie: "csrftoken=4jHVUvH3L9ltuySWehf8cepmzuS0pGXd",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error processing breast cancer detection:", error);
    return NextResponse.json(
      { error: "Failed to process image" },
      { status: 500 }
    );
  }
}
