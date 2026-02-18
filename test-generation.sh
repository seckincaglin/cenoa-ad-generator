#!/bin/bash

# Test the Cenoa Ad Generator API with a real combo

echo "🧪 Testing Cenoa Ad Generator API..."
echo "URL: https://cenoa-ad-generator.vercel.app/api/generate"
echo ""

# Test Combo 1: Amazon FBA Seller + High Fees
echo "📦 Test 1: Amazon FBA Seller + High Fees"
echo "Expected: 60-90s generation time"
echo ""

curl -X POST https://cenoa-ad-generator.vercel.app/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "persona": "Amazon FBA Seller",
    "hook": "You earned $50,000 last year. How much of it did Payoneer keep?",
    "problem": "Payoneer takes 8–10% of every payment. On $50K/yr that'"'"'s $4,000–5,000 straight into Payoneer'"'"'s pocket.",
    "valueProp": "Cenoa charges less than 1%. On the same $50K, you pay ~$500 — saving $3,500+ every year.",
    "trustSignal": "50,000+ freelancers and sellers joined Cenoa in just 12 months.",
    "cta": "Join Cenoa Free",
    "aspectRatioId": "square"
  }' \
  --max-time 120 \
  -w "\n\nHTTP Status: %{http_code}\nTotal Time: %{time_total}s\n" \
  -o response.json

echo ""
echo "✅ Response saved to response.json"
echo ""

# Check if response contains expected fields
if [ -f response.json ]; then
  echo "📊 Response preview:"
  jq -r 'if .fluxImageDataUrl then "✓ Flux image: " + (.fluxImageDataUrl | length | tostring) + " bytes" else "✗ No flux image" end' response.json 2>/dev/null || echo "Failed to parse JSON"
  jq -r 'if .copyVariations then "✓ Copy variations: " + (.copyVariations | length | tostring) else "✗ No copy variations" end' response.json 2>/dev/null
  jq -r 'if .error then "❌ Error: " + .error else "" end' response.json 2>/dev/null
fi

echo ""
echo "🎯 To test in browser: https://cenoa-ad-generator.vercel.app"
