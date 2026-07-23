Deno.serve(() =>
  Response.json(
    { error: 'This endpoint has been replaced by the secured consultation-request service.' },
    { status: 410 }
  )
);
