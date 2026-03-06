package com.bnt.iso.tango.util;

import java.io.PrintStream;
import java.util.List;
import java.util.Map;

public class SharedConstants {

    // Prevent instantiation, as all members are static
    private SharedConstants() {
    }

    public static final Map<String, String> FIELD_DESCRIPTIONS = Map.ofEntries(
            Map.entry("DE0", "MTI"),
            Map.entry("DE1", "Bitmap"),
            Map.entry("DE2", "Primary Account Number (PAN)"),
            Map.entry("DE3", "Processing Code"),
            Map.entry("DE4", "Amount, Transaction"),
            Map.entry("DE5", "Amount, Settlement"),
            Map.entry("DE6", "Amount, Cardholder Billing"),
            Map.entry("DE7", "Transmission Date & Time"),
            Map.entry("DE8", "Amount, Cardholder Billing Fee"),
            Map.entry("DE9", "Conversion Rate, Settlement"),
            Map.entry("DE10", "Conversion Rate, Cardholder Billing"),
            Map.entry("DE11", "Systems Trace Audit Number (STAN)"),
            Map.entry("DE12", "Time, Local Transaction"),
            Map.entry("DE13", "Date, Local Transaction"),
            Map.entry("DE14", "Date, Expiration"),
            Map.entry("DE15", "Date, Settlement"),
            Map.entry("DE16", "Date, Conversion"),
            Map.entry("DE17", "Date, Capture"),
            Map.entry("DE18", "Merchant Type"),
            Map.entry("DE19", "Acquiring Institution Country Code"),
            Map.entry("DE20", "PAN Country Code"),
            Map.entry("DE21", "Forwarding Institution Country Code"),
            Map.entry("DE22", "Point of Service Entry Mode"),
            Map.entry("DE23", "Card Sequence Number"),
            Map.entry("DE24", "Network International Identifier (NII)"),
            Map.entry("DE25", "Point of Service Condition Code"),
            Map.entry("DE26", "Point of Service PIN Capture Code"),
            Map.entry("DE27", "Authorization Identification Response Length"),
            Map.entry("DE28", "Amount, Transaction Fee"),
            Map.entry("DE29", "Amount, Settlement Fee"),
            Map.entry("DE30", "Amount, Transaction Processing Fee"),
            Map.entry("DE31", "Amount, Settlement Processing Fee"),
            Map.entry("DE32", "Acquiring Institution Identification Code"),
            Map.entry("DE33", "Forwarding Institution Identification Code"),
            Map.entry("DE34", "Primary Account Number, Extended"),
            Map.entry("DE35", "Track 2 Data"),
            Map.entry("DE36", "Track 3 Data"),
            Map.entry("DE37", "Retrieval Reference Number"),
            Map.entry("DE38", "Authorization Identification Response"),
            Map.entry("DE39", "Response Code"),
            Map.entry("DE40", "Service Restriction Code"),
            Map.entry("DE41", "Card Acceptor Terminal ID"),
            Map.entry("DE42", "Card Acceptor ID Code"),
            Map.entry("DE43", "Card Acceptor Name/Location"),
            Map.entry("DE44", "Additional Response Data"),
            Map.entry("DE45", "Track 1 Data"),
            Map.entry("DE46", "Additional Data (ISO)"),
            Map.entry("DE47", "Additional Data (National)"),
            Map.entry("DE48", "Additional Data (Private)"),
            Map.entry("DE49", "Currency Code, Transaction"),
            Map.entry("DE50", "Currency Code, Settlement"),
            Map.entry("DE51", "Currency Code, Cardholder Billing"),
            Map.entry("DE52", "PIN Data"),
            Map.entry("DE53", "Security Related Control Information"),
            Map.entry("DE54", "Additional Amounts"),
            Map.entry("DE55", "ICC Data – EMV"),
            Map.entry("DE56", "Reserved ISO"),
            Map.entry("DE57", "Reserved National"),
            Map.entry("DE58", "Reserved National"),
            Map.entry("DE59", "Reserved National"),
            Map.entry("DE60", "Reserved National / Advice Reason Code"),
            Map.entry("DE61", "Reserved Private"),
            Map.entry("DE62", "Reserved Private"),
            Map.entry("DE63", "Reserved Private"),
            Map.entry("DE64", "Message Authentication Code (MAC)"),
            Map.entry("DE65", "Extended Bitmap Indicator"),
            Map.entry("DE66", "Settlement Code"),
            Map.entry("DE67", "Extended Payment Code"),
            Map.entry("DE68", "Receiving Institution Country Code"),
            Map.entry("DE69", "Settlement Institution Country Code"),
            Map.entry("DE70", "Network Management Information Code"),
            Map.entry("DE71", "Message Number"),
            Map.entry("DE72", "Data Record"),
            Map.entry("DE73", "Date, Action"),
            Map.entry("DE74", "Credits, Number"),
            Map.entry("DE75", "Credits, Reversal Number"),
            Map.entry("DE76", "Debits, Number"),
            Map.entry("DE77", "Debits, Reversal Number"),
            Map.entry("DE78", "Transfer, Number"),
            Map.entry("DE79", "Transfer, Reversal Number"),
            Map.entry("DE80", "Inquiries, Number"),
            Map.entry("DE81", "Authorizations, Number"),
            Map.entry("DE82", "Credits, Processing Fee Amount"),
            Map.entry("DE83", "Credits, Transaction Fee Amount"),
            Map.entry("DE84", "Debits, Processing Fee Amount"),
            Map.entry("DE85", "Debits, Transaction Fee Amount"),
            Map.entry("DE86", "Credits, Amount"),
            Map.entry("DE87", "Credits, Reversal Amount"),
            Map.entry("DE88", "Debits, Amount"),
            Map.entry("DE89", "Debits, Reversal Amount"),
            Map.entry("DE90", "Original Data Elements"),
            Map.entry("DE91", "File Update Code"),
            Map.entry("DE92", "File Security Code"),
            Map.entry("DE93", "Response Indicator"),
            Map.entry("DE94", "Service Indicator"),
            Map.entry("DE95", "Replacement Amounts"),
            Map.entry("DE96", "Message Security Code"),
            Map.entry("DE97", "Amount, Net Settlement"),
            Map.entry("DE98", "Payee"),
            Map.entry("DE99", "Settlement Institution Identification Code"),
            Map.entry("DE100", "Receiving Institution Identification Code"),
            Map.entry("DE101", "File Name"),
            Map.entry("DE102", "Account Identification 1"),
            Map.entry("DE103", "Account Identification 2"),
            Map.entry("DE104", "Transaction Description"),
            Map.entry("DE105", "Reserved for ISO Use"),
            Map.entry("DE106", "Reserved for ISO Use"),
            Map.entry("DE107", "Reserved for ISO Use"),
            Map.entry("DE108", "Reserved for ISO Use"),
            Map.entry("DE109", "Reserved for ISO Use"),
            Map.entry("DE110", "Reserved for ISO Use"),
            Map.entry("DE111", "Reserved for National Use"),
            Map.entry("DE112", "Reserved for National Use"),
            Map.entry("DE113", "Reserved for National Use"),
            Map.entry("DE114", "Reserved for National Use"),
            Map.entry("DE115", "Reserved for National Use"),
            Map.entry("DE116", "Reserved for National Use"),
            Map.entry("DE117", "Reserved for National Use"),
            Map.entry("DE118", "Reserved for National Use"),
            Map.entry("DE119", "Reserved for National Use"),
            Map.entry("DE120", "Reserved for Private Use"),
            Map.entry("DE121", "Additional Data – Private"),
            Map.entry("DE122", "Reserved for Private Use"),
            Map.entry("DE123", "Reserved for Private Use"),
            Map.entry("DE124", "Reserved for Private Use"),
            Map.entry("DE125", "Reserved for Private Use"),
            Map.entry("DE126", "Reserved for Private Use"),
            Map.entry("DE127", "Reserved for Private Use"),
            Map.entry("DE128", "Message Authentication Code (MAC)")
    );


    public static final Map<String, List<String>> MTI_API = Map.of(
            // 0100 — MTI 100
            "0100", List.of(
                    "Cash Deposit",
                    "Balance Enquiry",
                    "PIN Unlock",
                    "PIN Change",
                    "Mini Statement (Paid In)",
                    "Mini Statement (Paid InOut)",
                    "Mini Statement (Paid Out)",
                    "Account List",
                    "Customer Start"
            ),

            // 0200 — MTI 200
            "0200", List.of(
                    "ATM Debit",
                    "Cash Deposit Item",
                    "Cash Deposit Item Confirm",
                    "Bill Payment Debit Confirm",
                    "Cash Deposit Item",
                    "PIN Change Confirm",
                    "PIN Unlock Confirm"
            ),

            // 0420 — MTI 420
            "0420", List.of(
                    "Cash Deposit Item Confirm Reversal",
                    "Debit Reversal",
                    "PIN Unlock Reversal",
                    "PIN Change Confirm Reverse"
            ),

            // 0421 — MTI 421 (Reversal Advice Repeat)
            "0421", List.of(
                    "Cash Deposit Item Confirm Reversal",
                    "Debit Reversal",
                    "PIN Unlock Reversal",
                    "PIN Change Confirm Reverse"
            ),

            // 0800 — Network Management Request
            "0800", List.of(
                    "Sign on/off",
                    "Echo Test",
                    "Key Exchange"
            )
    );
}