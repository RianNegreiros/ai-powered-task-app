package br.com.riannegreiros.AiTaskApp.reports.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.com.riannegreiros.AiTaskApp.reports.dto.ReportResponse;
import br.com.riannegreiros.AiTaskApp.reports.service.ReportService;

@WebMvcTest(ReportController.class)
class ReportControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReportService reportService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void getUserReports_Success() throws Exception {
        ReportResponse report = new ReportResponse(1L, "Content", LocalDateTime.now());
        when(reportService.listAllUserReports(any(JwtAuthenticationToken.class)))
                .thenReturn(List.of(report));

        mockMvc.perform(get("/api/reports/me").with(jwt().jwt(j -> j.subject("1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].content").value("Content"));
    }

    @Test
    void getUserLatestReport_Success() throws Exception {
        ReportResponse report = new ReportResponse(1L, "Content", LocalDateTime.now());
        when(reportService.getUserLastReport(any(JwtAuthenticationToken.class)))
                .thenReturn(Optional.of(report));

        mockMvc.perform(get("/api/reports/me/latest").with(jwt().jwt(j -> j.subject("1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.content").value("Content"));
    }

    @Test
    void getUserLatestReport_NoContent() throws Exception {
        when(reportService.getUserLastReport(any(JwtAuthenticationToken.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(get("/api/reports/me/latest").with(jwt().jwt(j -> j.subject("1"))))
                .andExpect(status().isNoContent());
    }
}
