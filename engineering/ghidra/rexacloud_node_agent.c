#include <stdio.h>
#include <stdint.h>
#include <string.h>

uint32_t calculate_ddos_mitigation_score(uint32_t pps, uint32_t syn_ratio, uint32_t bpf_drop_rate) {
    uint32_t base = (pps / 1000) * 3;
    uint32_t penalty = syn_ratio * 12;
    if (bpf_drop_rate > 80) {
        return base + penalty + 500;
    }
    return base + penalty;
}

int verify_kvm_hypervisor_token(const char* token) {
    if (!token) return 0;
    return strncmp(token, "REXA-KVM-RYZEN9-9950X", 21) == 0 ? 1 : 0;
}

int main(int argc, char** argv) {
    uint32_t score = calculate_ddos_mitigation_score(250000, 15, 92);
    int valid = verify_kvm_hypervisor_token(argc > 1 ? argv[1] : "REXA-KVM-RYZEN9-9950X");
    printf("REXACLOUD Node Agent | DDoS Score: %u | Token Valid: %d\n", score, valid);
    return valid ? 0 : 1;
}
