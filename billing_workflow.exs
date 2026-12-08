defmodule RocketShowcase.BillingWorkflow do
  use Rocket.Flow

  expose(:workflow, :billing_workflow)

  defagent(:billing_decision,
    prompt: """
    Triage the support request. Route duplicate invoice charges to Billing.
    Score urgency from 1 to 5. Use 3 for a deadline this week when service is still working.
    Require human review before money moves. Return the schema fields as JSON.
    """,
    output_schema:
      object(
        route: choice(["Billing", "Accounts", "Technical support"]),
        urgency: integer(1..5),
        needs_review: boolean()
      )
  )

  defagent(:billing_evidence,
    prompt: "Summarize the customer's evidence in one sentence. Do not infer missing facts."
  )

  defagent(:billing_reply,
    prompt:
      "Use the decision and evidence to draft a reply. Never claim an action has already happened."
  )

  defworkflow :assess_billing_request do
    parallel do
      branch :decision do
        run_agent(:billing_decision)
      end

      branch :evidence do
        run_agent(:billing_evidence)
      end
    end
  end

  defworkflow :billing_workflow do
    attempt do
      sequence do
        step(:check_invoice)
        run_workflow(:assess_billing_request)

        route [:decision, :needs_review] do
          on true do
            step(:request_review)
          end

          on false do
            run_agent(:billing_reply)
          end
        end
      end
    else
      on_error :invoice_required do
        step(:ask_for_invoice)
      end
    end
  end

  def check_invoice(request) when is_binary(request) do
    if Regex.match?(~r/\bINV-\d+\b/i, request),
      do: {:ok, request},
      else: reject(:invoice_required)
  end

  def check_invoice(_), do: reject(:invoice_required)

  def ask_for_invoice(_rejection) do
    {:ok, %{"disposition" => "needs_information", "reply" => "Could you share the invoice ID?"}}
  end

  def request_review(result), do: {:ok, Map.put(result, "disposition", "human_review")}

  defworkflow :approve_billing_review do
    sequence do
      approval(:billing_review, "Approve this billing review summary for internal publication.")
      step(:mark_approved)
    end
  end

  def mark_approved(%{} = result), do: {:ok, Map.put(result, "disposition", "approved")}

  defschedule(:weekday_billing_review,
    workflow: :billing_workflow,
    cron: "0 9 * * MON-FRI",
    input:
      "Invoice INV-2048 was charged twice. Both charges cleared. The account works. Review is needed by the end of the week.",
    missed: :latest,
    enabled: false
  )
end
